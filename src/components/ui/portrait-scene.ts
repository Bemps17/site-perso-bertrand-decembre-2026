import { correspondance, REEL, REVE } from "./portrait-reperes";

/** Zone couverte par la trame, en pixels du portrait : plus large que lui, pour les épaules de la photo réelle. */
const TRAME = { x: -420, y: -80, l: 1864, h: 1720, colonnes: 72, lignes: 66 };
const VOL = 0.75;
const MUE = 2.4;

const SOMMET = `#version 300 es
layout(location = 0) in vec2 reve;
layout(location = 1) in vec2 reel;
uniform vec2 uEcran;
uniform vec4 uCadre;
uniform vec4 uPose;
uniform float uMue, uTemps, uRemous;
out vec2 vReve, vReel;
out float vMue;
void main() {
  // La mue part du nez et gagne les épaules.
  vec2 centre = vec2(520.0, 560.0);
  vec2 ecart = reve - centre;
  float loin = length(ecart) / 1100.0;
  vMue = clamp((uMue * 1.75 - loin) / 0.75, 0.0, 1.0);
  float m = smoothstep(0.0, 1.0, vMue);
  vec2 p = mix(reve, reel * uPose.z + uPose.xy, m);
  // Au passage, l'image ondule comme une surface d'eau.
  float onde = sin(m * 3.14159) * uRemous;
  p += normalize(ecart + 0.001) * onde * 13.0 * sin(loin * 26.0 - uTemps * 7.0);
  p.x += onde * 7.0 * sin(p.y * 0.016 + uTemps * 5.0);
  vReve = reve / vec2(${REVE.largeur}.0, ${REVE.hauteur}.0);
  vReel = reel / vec2(${REEL.largeur}.0, ${REEL.hauteur}.0);
  vec2 ecran = uCadre.xy + p * uCadre.z;
  gl_Position = vec4(ecran.x / uEcran.x * 2.0 - 1.0, 1.0 - ecran.y / uEcran.y * 2.0, 0.0, 1.0);
}`;

const FRAGMENT = `#version 300 es
precision highp float;
uniform sampler2D uReve, uReel;
uniform vec3 uLueur;
uniform float uRemous;
in vec2 vReve, vReel;
in float vMue;
out vec4 couleur;
float hasard(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float dedans(vec2 uv) { vec2 d = step(0.0, uv) * step(uv, vec2(1.0)); return d.x * d.y; }
void main() {
  vec4 reve = texture(uReve, vReve) * dedans(vReve);
  // Le même fondu que la classe fondu-portrait, au point près : à l'arrivée, l'image de la page prend la suite sans saut.
  vec3 bord3 = clamp(vec3((1.0 - vReve.y) / 0.26, vReve.x / 0.05, (1.0 - vReve.x) / 0.09), 0.0, 1.0);
  reve *= bord3.x * bord3.y * bord3.z;
  vec4 reel = texture(uReel, vReel) * dedans(vReel);
  reel *= smoothstep(1.0, 0.8, vReel.y) * smoothstep(0.0, 0.13, vReel.x) * smoothstep(1.0, 0.87, vReel.x);

  // Des écailles, en quinconce : chacune change de peau à son tour.
  vec2 e = vReve * vec2(34.0, 51.0) * vec2(1.0, 1.1547);
  vec2 a = vec2(mod(e.x, 1.0) - 0.5, mod(e.y, 2.0) - 1.0), b = vec2(mod(e.x + 0.5, 1.0) - 0.5, mod(e.y + 1.0, 2.0) - 1.0);
  vec2 c = dot(a, a) < dot(b, b) ? a : b;
  float bord = max(abs(c.x), dot(abs(c), vec2(0.5, 0.75))) * 2.0;
  float tour = hasard(floor((e - c) * 2.0 + 0.5)) * 0.45;
  float k = smoothstep(tour, tour + 0.4, vMue * 0.95 - 0.05);
  k = mix(smoothstep(0.15, 0.85, vMue), k, uRemous);
  couleur = mix(reve, reel, k);
  // Leur bord s'allume le temps du passage.
  float vif = k * (1.0 - k) * 4.0 * uRemous;
  couleur.rgb += uLueur * couleur.a * vif * (0.1 + 0.75 * smoothstep(0.62, 1.0, bord));
}`;

async function charger(gl: WebGL2RenderingContext, programme: WebGLProgram, nom: string, fichier: string, rang: number) {
  const reponse = await fetch(fichier);
  if (!reponse.ok) throw new Error(`Image absente : ${fichier}`);
  const image = await createImageBitmap(await reponse.blob(), { premultiplyAlpha: "premultiply", colorSpaceConversion: "none" });
  gl.activeTexture(gl.TEXTURE0 + rang);
  gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, image);
  gl.generateMipmap(gl.TEXTURE_2D);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.uniform1i(gl.getUniformLocation(programme, nom), rang);
  image.close();
}

function trame() {
  const { x, y, l, h, colonnes, lignes } = TRAME;
  const vers = correspondance();
  const points: number[] = [], rangs: number[] = [];
  for (let j = 0; j <= lignes; j++)
    for (let i = 0; i <= colonnes; i++) {
      const px = x + (l * i) / colonnes, py = y + (h * j) / lignes;
      points.push(px, py, ...vers(px, py));
      if (i === colonnes || j === lignes) continue;
      const n = j * (colonnes + 1) + i;
      rangs.push(n, n + 1, n + colonnes + 1, n + 1, n + colonnes + 2, n + colonnes + 1);
    }
  return { points: new Float32Array(points), rangs: new Uint16Array(rangs) };
}

type Cadre = { left: number; top: number; width: number };
export type Scene = { viser: (reel: boolean) => void; rentrer: () => Promise<void>; arreter: () => void };

/**
 * Agrandit le portrait depuis sa place dans la page (`depart`) jusqu'à son cadre (`arrivee`), puis le fait muer. L'anneau (`neon`) voyage avec lui.
 * `finesse` plafonne les pixels dessinés par point d'écran. `surPremiere` prévient quand la première image est dessinée. Rend `null` si l'appareil ne sait pas faire.
 */
export async function creerScene(toile: HTMLCanvasElement, depart: () => Cadre, arrivee: () => Cadre, neon: HTMLElement, finesse: number, surPremiere: () => void, surPerte: () => void): Promise<Scene | null> {
  const gl = toile.getContext("webgl2", { alpha: true, premultipliedAlpha: true, antialias: false, depth: false });
  if (!gl) return null;
  const programme = gl.createProgram();
  for (const [type, source] of [[gl.VERTEX_SHADER, SOMMET], [gl.FRAGMENT_SHADER, FRAGMENT]] as const) {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, source);
    gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS) && !gl.isContextLost()) console.error(gl.getShaderInfoLog(s));
    gl.attachShader(programme, s);
  }
  gl.linkProgram(programme);
  if (!gl.getProgramParameter(programme, gl.LINK_STATUS)) return null;
  gl.useProgram(programme);
  const { points, rangs } = trame();
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, points, gl.STATIC_DRAW);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, rangs, gl.STATIC_DRAW);
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i);
    gl.vertexAttribPointer(i, 2, gl.FLOAT, false, 16, i * 8);
  }
  await Promise.all([charger(gl, programme, "uReve", REVE.fichier, 0), charger(gl, programme, "uReel", REEL.fichier, 1)]);
  if (gl.isContextLost()) return null;

  const place = (nom: string) => gl.getUniformLocation(programme, nom);
  const lieux = { ecran: place("uEcran"), cadre: place("uCadre"), mue: place("uMue"), temps: place("uTemps"), remous: place("uRemous") };
  gl.uniform4f(place("uPose"), REEL.x, REEL.y, REEL.echelle, 0);
  const lueur = getComputedStyle(toile).getPropertyValue("--color-aube").trim();
  gl.uniform3f(place("uLueur"), ...([1, 3, 5].map((i) => parseInt(lueur.slice(i, i + 2), 16) / 255 || 0) as [number, number, number]));

  const e = { vol: 0, mue: 0, versVol: 1, versMue: 0, temps: 0, avant: 0, demande: 0, montre: false };
  let rentre: (() => void) | undefined;

  function peindre(t: number) {
    e.demande = 0;
    const delta = e.avant ? Math.min((t - e.avant) / 1000, 0.1) : 0;
    e.avant = t;
    e.temps += delta;
    const avancer = (de: number, vers: number, duree: number) => (de < vers ? Math.min(vers, de + delta / duree) : Math.max(vers, de - delta / duree));
    e.vol = avancer(e.vol, e.versVol, VOL);
    e.mue = avancer(e.mue, e.versMue, rentre ? VOL * 0.9 : MUE);

    const l = toile.clientWidth, h = toile.clientHeight;
    const dpr = Math.min(devicePixelRatio, finesse);
    if (toile.width !== Math.round(l * dpr) || toile.height !== Math.round(h * dpr)) {
      toile.width = Math.round(l * dpr);
      toile.height = Math.round(h * dpr);
    }
    const a = depart(), b = arrivee(), k = 1 - (1 - e.vol) ** 3;
    const mele = (x: number, y: number) => x + (y - x) * k;
    const x = mele(a.left, b.left), y = mele(a.top, b.top), largeur = mele(a.width, b.width);
    neon.style.transform = `translate(${x - b.left}px, ${y - b.top}px) scale(${largeur / b.width})`;
    gl!.viewport(0, 0, toile.width, toile.height);
    gl!.clearColor(0, 0, 0, 0);
    gl!.clear(gl!.COLOR_BUFFER_BIT);
    gl!.uniform2f(lieux.ecran, l, h);
    gl!.uniform4f(lieux.cadre, x, y, largeur / REVE.largeur, 0);
    gl!.uniform1f(lieux.mue, e.mue);
    gl!.uniform1f(lieux.temps, e.temps);
    gl!.uniform1f(lieux.remous, rentre ? 0 : 1);
    gl!.drawElements(gl!.TRIANGLES, rangs.length, gl!.UNSIGNED_SHORT, 0);
    if (!e.montre) {
      e.montre = true;
      surPremiere();
    }
    if (e.vol !== e.versVol || e.mue !== e.versMue) relancer();
    else {
      e.avant = 0;
      rentre?.();
    }
  }
  const relancer = () => {
    if (!e.demande) e.demande = requestAnimationFrame(peindre);
  };
  addEventListener("resize", relancer);
  toile.addEventListener("webglcontextlost", surPerte);
  relancer();

  return {
    viser(reel) {
      e.versMue = reel ? 1 : 0;
      relancer();
    },
    rentrer: () =>
      new Promise((fini) => {
        rentre = fini;
        e.versMue = 0;
        e.versVol = 0;
        relancer();
      }),
    arreter() {
      cancelAnimationFrame(e.demande);
      removeEventListener("resize", relancer);
      toile.removeEventListener("webglcontextlost", surPerte);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    },
  };
}
