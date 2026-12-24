import { fragment } from "@/scene/aube/shaders";

function remplacer(source: string, avant: string, apres: string): string {
  if (!source.includes(avant)) throw new Error(`Shader de l'aube modifié : « ${avant} » introuvable`);
  return source.replace(avant, apres);
}

/** L'aube du site, avec un soleil dont on règle la taille et la couleur. */
export const aube = (complet: boolean) => {
  let s = `#define PAS ${complet ? 20 : 12}\n#define OCTAVES ${complet ? 5 : 4}\n${fragment}`;
  s = remplacer(s, "uniform float uAltitude;", "uniform float uAltitude;\nuniform float uGrand;\nuniform vec3 uTeinte;");
  // Un vrai corps : le cœur est presque blanc, le bord est de braise, et la surface bouillonne lentement.
  s = remplacer(
    s,
    "float disque = smoothstep(0.0100, 0.0060, angle);\n    c = vec3(1.0, 0.86, 0.70) * disque * 60.0 * passe;",
    `float bord = angle / (0.0100 * uGrand);
    disque = smoothstep(1.0, 0.985, bord);
    float coeur = sqrt(max(0.0, 1.0 - bord * bord));
    vec3 lieu = (d - uSoleil) * 900.0 / uGrand + uTemps * 0.05;
    float grain = bruit(lieu + 1.6 * bruit(lieu * 0.6 - uTemps * 0.08));
    grain = grain * 0.6 + 0.4 * bruit(lieu * 2.7 + uTemps * 0.1);
    vec3 feu = mix(vec3(2.1, 0.42, 0.03), vec3(4.2, 2.1, 0.75), smoothstep(0.05, 0.95, coeur + (grain - 0.5) * 0.75));
    c = feu * uTeinte * disque * passe;`,
  );
  s = remplacer(s, "vec3 c;\n  if (touche)", "vec3 c;\n  float disque = 0.0;\n  if (touche)");
  s = remplacer(
    s,
    "c += diffusee;",
    `c += diffusee * mix(vec3(1.0), uTeinte, 0.75) * mix(0.24, 0.1, disque);
  angle = max(0.0, angle - 0.0095 * uGrand) / (1.0 + uGrand * 0.09);`,
  );
  return remplacer(s, "c += uLever * (", "c += uTeinte * uLever * mix(0.48, 0.05, disque) * (");
};

/**
 * Le mode clair : au-dessus d'une mer de nuages, en plein jour. La lune se lève dans un ciel clair,
 * comme on la voit vraiment certains après-midi.
 */
export const jour = /* glsl */ `
precision highp float;
uniform vec2 uTaille;
uniform vec2 uLune;
uniform float uRayon;
uniform float uTemps;
uniform float uHorizon;
uniform float uRoulis;
uniform vec3 uTeinte;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
// Des bosses rondes plutôt que des vagues : la forme des cumulus.
float bosses(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 5; i++) {
    s += a * (1.0 - abs(bruit(p) * 2.0 - 1.0));
    p = mat2(1.6, 1.2, -1.2, 1.6) * p + 7.3;
    a *= 0.5;
  }
  return s;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uTaille) / uTaille.y;
  float cr = cos(uRoulis), sr = sin(uRoulis);
  vec2 q = mat2(cr, sr, -sr, cr) * uv;
  float haut = q.y - uHorizon;

  vec3 bas = mix(vec3(1.0, 0.90, 0.78), uTeinte, 0.35);
  vec3 c = mix(bas, vec3(0.80, 0.90, 0.985), smoothstep(-0.02, 0.34, haut));
  c = mix(c, vec3(0.56, 0.76, 0.95), smoothstep(0.2, 1.0, haut));

  vec2 l = (uv - uLune) / uRayon;
  float r = length(l);
  c += vec3(1.0, 0.97, 0.9) * 0.10 * exp(-max(0.0, r - 1.0) * 2.2);
  if (r < 1.02) {
    vec3 n = vec3(l, sqrt(max(0.0, 1.0 - r * r)));
    float mers = smoothstep(0.42, 0.72, bosses(n.xy / (0.6 + n.z) * 1.3 + 3.0));
    float grain = bosses(n.xy / (0.5 + n.z) * 5.0 + 9.0);
    float jourLune = smoothstep(-0.25, 0.75, dot(n, normalize(vec3(-0.55, 0.45, 0.6))));
    vec3 pierre = mix(vec3(0.99, 0.98, 0.965), vec3(0.80, 0.85, 0.915), mers * 0.75) - (grain - 0.5) * 0.09;
    // Le ciel passe devant la partie à l'ombre : c'est ce qui la rend pâle.
    vec3 lune = mix(c, pierre, 0.18 + 0.8 * jourLune);
    c = mix(c, lune, smoothstep(1.0, 0.985, r));
  }

  for (int i = 0; i < 6; i++) {
    float k = float(i) / 5.0;
    float echelle = mix(9.0, 1.5, sqrt(k));
    float base = uHorizon - 0.62 * k * k;
    vec2 p = vec2(q.x * echelle + float(i) * 13.7 + uTemps * mix(0.006, 0.03, k), q.y * echelle * 1.25 + float(i) * 5.1);
    float forme = bosses(p);
    float bord = base + (forme - 0.55) * mix(0.05, 0.42, k) - q.y;
    float a = smoothstep(0.0, mix(0.012, 0.035, k), bord);
    float lumiere = clamp((forme - bosses(p + vec2(-0.16, 0.2))) * 2.4 + 0.55, 0.0, 1.0);
    vec3 nuage = mix(vec3(0.70, 0.78, 0.90), vec3(1.0, 0.985, 0.96), lumiere);
    nuage = mix(nuage, bas * 1.02, (1.0 - k) * 0.5);
    nuage = mix(nuage, vec3(0.955, 0.965, 0.985), smoothstep(0.02, 0.5, bord) * 0.75);
    c = mix(c, nuage, a);
  }
  c += (hash(gl_FragCoord.xy) - 0.5) / 200.0;
  gl_FragColor = vec4(c, 1.0);
}
`;

/** Une peau de caméléon : des écailles rondes, dont la couleur change par vagues. Découpée par les lettres. */
export const peau = /* glsl */ `
precision highp float;
uniform vec2 uTaille;
uniform float uTemps;
uniform float uEcaille;
uniform vec2 uDoigt;
uniform float uClair;
uniform sampler2D uTexte;

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash(i), hash(i + vec2(1, 0)), f.x), mix(hash(i + vec2(0, 1)), hash(i + vec2(1, 1)), f.x), f.y);
}
vec3 robe(float t) {
  t = fract(t) * 5.0;
  vec3 a = vec3(0.05, 0.72, 0.42), b = vec3(0.02, 0.72, 0.78), c = vec3(0.96, 0.82, 0.18), d = vec3(1.0, 0.56, 0.04), e = vec3(0.95, 0.30, 0.20);
  float f = smoothstep(0.0, 1.0, fract(t));
  if (t < 1.0) return mix(b, a, f);
  if (t < 2.0) return mix(a, c, f);
  if (t < 3.0) return mix(c, d, f);
  if (t < 4.0) return mix(d, e, f);
  return mix(e, b, f);
}
void main() {
  vec2 px = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
  float a = texture2D(uTexte, px / uTaille).a;
  if (a < 0.01) { gl_FragColor = vec4(0.0); return; }

  vec2 p = px / uEcaille;
  vec2 cellule = floor(p), centre = vec2(0.0);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = cellule + vec2(float(x), float(y));
    vec2 s = o + 0.5 + 0.34 * (vec2(hash(o), hash(o + 41.0)) * 2.0 - 1.0);
    float d = length(p - s);
    if (d < d1) { d2 = d1; d1 = d; centre = s; } else if (d < d2) d2 = d;
  }
  float bord = smoothstep(0.02, 0.28, d2 - d1);
  vec2 lieu = centre * uEcaille / uTaille.x;
  float doigt = exp(-pow(length(centre * uEcaille - uDoigt) / (uTaille.x * 0.22), 2.0));
  // Chaque écaille garde une seule couleur, comme sur l'animal.
  float t = lieu.x * 0.42 + lieu.y * 0.5 + bruit(lieu * 5.0 + uTemps * 0.12) * 0.45 - uTemps * 0.05 + doigt * 0.35;
  vec3 c = robe(t + hash(centre) * 0.05);
  vec3 n = normalize(vec3((p - centre) * 1.3 * smoothstep(0.0, 0.6, d1), 0.8));
  float l = max(0.0, dot(n, normalize(vec3(-0.45, -0.7, 0.75))));
  c *= 0.62 + 0.62 * l;
  c += pow(l, 22.0) * 0.45;
  c = mix(c * 0.42, c, bord);
  c = mix(c, c * c * 0.8, uClair);
  gl_FragColor = vec4(c, 1.0) * a;
}
`;
