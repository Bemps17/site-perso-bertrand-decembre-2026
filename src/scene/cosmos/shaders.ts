/**
 * Le fond de tout le site : un ciel d'espace vu à travers un verre dépoli. Il est dessiné petit
 * puis agrandi, ce qui donne le flou sans rien coûter. Les objets sont rangés sur une colonne
 * qui se répète et monte quand on descend dans la page, chacun à sa vitesse.
 */
export const cosmos = /* glsl */ `
precision highp float;
uniform vec2 uTaille;
uniform float uTemps;
uniform float uDescente;
uniform float uClair;

const float PERIODE = 3.6;
const float FLOU = 0.011;

float hasard(vec2 p) {
  p = fract(p * vec2(123.34, 345.45));
  p += dot(p, p + 34.345);
  return fract(p.x * p.y);
}
float bruit(vec2 p) {
  vec2 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hasard(i), hasard(i + vec2(1, 0)), f.x), mix(hasard(i + vec2(0, 1)), hasard(i + vec2(1, 1)), f.x), f.y);
}
float nuage(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) { s += a * bruit(p); p = p * 2.03 + 17.1; a *= 0.5; }
  return s;
}
mat2 tourner(float a) { float c = cos(a), s = sin(a); return mat2(c, s, -s, c); }
void poser(inout vec3 c, vec3 dessus, float a) { c = mix(c, dessus, clamp(a, 0.0, 1.0)); }
float disque(float r, float rayon) { return smoothstep(rayon + FLOU, rayon - FLOU, r); }

/** Position par rapport à un objet : x en part de la demi-largeur, y sur la colonne. */
vec2 vers(vec2 p, float large, float x, float y, float profondeur) {
  float h = p.y - uDescente * profondeur - y;
  return vec2(p.x - x * large, mod(h + PERIODE * 0.5, PERIODE) - PERIODE * 0.5);
}

/** Une boule éclairée par la gauche, avec ses bandes de nuages. */
void planete(inout vec3 c, vec2 q, float r, vec3 claire, vec3 sombre, float bandes) {
  float d = length(q);
  if (d > r * 1.6) return;
  vec2 u = q / r;
  float z = sqrt(max(0.0, 1.0 - dot(u, u)));
  float lumiere = clamp(dot(vec3(u, z), normalize(vec3(-0.65, 0.5, 0.55))), 0.0, 1.0);
  float motif = nuage(vec2(u.x * 1.2 + uTemps * 0.02, u.y * bandes));
  vec3 s = mix(sombre, claire, smoothstep(0.25, 0.75, motif)) * mix(0.12 + 0.5 * uClair, 1.25, lumiere);
  c += claire * (1.0 - uClair) * 0.35 * smoothstep(r * 1.6, r, d) * clamp(0.6 - u.x * 0.5 + u.y * 0.4, 0.0, 1.0);
  poser(c, s, disque(d, r));
}

void systemeSolaire(inout vec3 c, vec2 q, float t) {
  if (length(q) > 0.62 * t) return;
  vec2 e = tourner(0.42) * q;
  e.y *= 2.7;
  float r = length(e) / t;
  for (int i = 0; i < 4; i++) {
    float o = 0.17 + float(i) * 0.115;
    poser(c, mix(vec3(0.75, 0.5, 0.25), vec3(0.75, 0.5, 0.3), uClair), 0.5 * smoothstep(0.016, 0.0, abs(r - o)));
  }
  float s = length(q) / t;
  poser(c, vec3(1.0, 0.42, 0.06), exp(-s * 13.0) * 0.9);
  poser(c, mix(vec3(1.0, 0.72, 0.25), vec3(1.0, 0.5, 0.1), smoothstep(0.02, 0.085, s)), smoothstep(0.095, 0.07, s));
  for (int i = 0; i < 4; i++) {
    float n = float(i), o = 0.17 + n * 0.115;
    float a = uTemps * (0.34 / (1.0 + n * 0.75)) + n * 2.1 + 0.6;
    vec2 pl = vec2(cos(a), sin(a) / 2.7) * o * t * tourner(0.42);
    vec3 teinte = i == 0 ? vec3(0.85, 0.7, 0.55) : i == 1 ? vec3(0.3, 0.65, 1.0) : i == 2 ? vec3(1.0, 0.4, 0.2) : vec3(0.95, 0.75, 0.45);
    float cache = step(0.0, sin(a)) * smoothstep(0.1, 0.07, s);
    poser(c, teinte, (1.0 - cache) * disque(length(q - pl), (0.016 + 0.007 * mod(n * 1.7, 2.0)) * t));
  }
}

void saturne(inout vec3 c, vec2 q, float r) {
  vec2 e = tourner(-0.35) * q;
  float a = length(vec2(e.x, e.y * 3.4)) / r;
  float anneau = smoothstep(1.35, 1.45, a) * smoothstep(2.35, 2.2, a) * (0.55 + 0.45 * sin(a * 19.0));
  vec3 teinte = vec3(0.95, 0.72, 0.45);
  if (e.y > 0.0) poser(c, teinte, anneau * 0.8);
  planete(c, e, r, vec3(1.0, 0.68, 0.32), vec3(0.6, 0.28, 0.1), 5.0);
  if (e.y <= 0.0) poser(c, teinte, anneau * 0.95);
}

void galaxie(inout vec3 c, vec2 q, float t, vec3 bras, float sens) {
  vec2 e = tourner(0.5 * sens) * q / t;
  e.y *= 1.75;
  float r = length(e);
  if (r > 1.3) return;
  float a = atan(e.y, e.x) * sens;
  float spirale = pow(0.5 + 0.5 * cos(2.0 * a + 7.0 * log(r + 0.06) + uTemps * 0.09), 2.2);
  float grain = 0.55 + 0.9 * nuage(e * 6.0 + 3.0);
  float force = exp(-r * 2.6) * smoothstep(1.2, 0.5, r);
  poser(c, bras, force * (0.22 + 1.7 * spirale) * grain);
  poser(c, vec3(1.0, 0.82, 0.55), exp(-r * 11.0) * 1.1);
}

/** Une fusée décolle de temps en temps, avec sa flamme et sa fumée. */
void fusee(inout vec3 c, vec2 p, float large, float decalage, float duree) {
  float cycle = uTemps / duree + decalage;
  float n = floor(cycle), t = fract(cycle) * duree / 8.5;
  if (t > 1.0) return;
  float cote = hasard(vec2(n, decalage * 9.0 + 1.0));
  float x = (cote < 0.5 ? -0.72 + cote * 0.5 : 0.22 + cote * 0.5) * large;
  float penche = (hasard(vec2(n, 4.0)) - 0.5) * 0.22;
  float monte = t * t * 1.25 + t * 0.35;
  const float TAILLE = 0.17;
  vec2 q = tourner(penche) * (p - vec2(x, -0.62 + monte * 1.15)) / TAILLE;

  // La fumée s'élargit et se dissipe derrière elle.
  float sous = -0.5 - q.y;
  if (sous > 0.0) {
    float vague = nuage(vec2(q.x * 1.6 + n, q.y * 0.9 + uTemps * 2.2));
    float largeur = 0.11 + sous * 0.09 + (vague - 0.45) * 0.3 * min(1.0, sous);
    float fumee = smoothstep(largeur + 0.12, largeur - 0.1, abs(q.x)) * exp(-sous * 0.42);
    poser(c, mix(vec3(0.62, 0.6, 0.66), vec3(0.7, 0.76, 0.86), uClair), fumee * 0.55);
    float vacille = 0.85 + 0.15 * sin(uTemps * 41.0) * sin(uTemps * 27.0);
    float flamme = smoothstep(0.19 * (1.0 - sous / 1.25), 0.0, abs(q.x)) * smoothstep(1.25 * vacille, 0.0, sous);
    poser(c, vec3(1.0, 0.42, 0.05), flamme * 1.5);
    poser(c, vec3(1.0, 0.85, 0.5), flamme * flamme * 1.5);
    c += vec3(1.0, 0.45, 0.1) * 0.3 * (1.0 - uClair) * exp(-length(vec2(q.x, sous * 0.7)) * 1.6);
  }
  if (abs(q.x) > 0.6 || abs(q.y) > 0.75) return;
  const float NET = 0.05;
  float ailes = q.y > -0.52 && q.y < -0.1 ? 0.15 + 0.2 * smoothstep(-0.1, -0.45, q.y) : 0.0;
  poser(c, vec3(1.0, 0.45, 0.08), smoothstep(ailes + NET, ailes - NET, abs(q.x)) * step(0.01, ailes));
  float corps = q.y > 0.1 ? 0.16 * sqrt(max(0.0, 1.0 - pow((q.y - 0.1) / 0.48, 2.0))) : 0.16 - 0.04 * smoothstep(-0.2, -0.5, q.y);
  float dedans = smoothstep(corps + NET, corps - NET, abs(q.x)) * smoothstep(-0.54, -0.48, q.y) * smoothstep(0.6, 0.55, q.y);
  vec3 tole = mix(vec3(0.95, 0.95, 1.0), vec3(0.45, 0.47, 0.6), smoothstep(-0.1, 0.16, q.x));
  poser(c, q.y > 0.33 ? vec3(1.0, 0.45, 0.08) : tole, dedans);
  poser(c, vec3(0.15, 0.45, 0.85), smoothstep(0.085, 0.045, length(q - vec2(0.0, 0.12))));
}

float etoiles(vec2 p, float pas, float seuil) {
  vec2 i = floor(p / pas), f = fract(p / pas) - 0.5;
  float h = hasard(i);
  if (h < seuil) return 0.0;
  vec2 ou = (vec2(hasard(i + 7.0), hasard(i + 13.0)) - 0.5) * 0.7;
  float scintille = 0.6 + 0.4 * sin(uTemps * (0.8 + h * 2.0) + h * 90.0);
  return smoothstep(0.14, 0.0, length(f - ou)) * scintille;
}

void main() {
  vec2 p = (gl_FragCoord.xy - 0.5 * uTaille) / uTaille.y;
  float large = 0.5 * uTaille.x / uTaille.y;
  float t = clamp(0.62 + large * 0.55, 0.7, 1.15);

  vec3 nuit = vec3(0.012, 0.013, 0.035), jour = vec3(0.84, 0.92, 1.0);
  vec3 c = mix(nuit, jour, uClair);
  vec2 v = vec2(p.x, p.y - uDescente * 0.12);
  float brume = nuage(v * 2.1 + vec2(uTemps * 0.008, 3.0));
  float chaud = nuage(v * 1.5 + vec2(9.0, -uTemps * 0.006));
  c += (1.0 - uClair) * (vec3(0.02, 0.09, 0.26) * smoothstep(0.38, 0.8, brume) * 1.5 + vec3(0.3, 0.1, 0.02) * smoothstep(0.5, 0.85, chaud));
  poser(c, vec3(1.0), uClair * 0.9 * smoothstep(0.42, 0.75, brume));
  float points = etoiles(v, 0.045, 0.72) + etoiles(vec2(p.x, p.y - uDescente * 0.2) + 5.0, 0.08, 0.78) * 1.3;
  c += (1.0 - uClair) * vec3(0.9, 0.92, 1.0) * points;

  galaxie(c, vers(p, large, 0.45, 0.62, 0.22), 0.42 * t, mix(vec3(0.3, 0.55, 1.0), vec3(0.5, 0.65, 0.95), uClair), 1.0);
  systemeSolaire(c, vers(p, large, -0.15, -0.28, 0.34), t);
  saturne(c, vers(p, large, 0.6, -1.12, 0.42), 0.12 * t);
  galaxie(c, vers(p, large, -0.55, -1.5, 0.24), 0.34 * t, mix(vec3(1.0, 0.5, 0.2), vec3(0.95, 0.7, 0.5), uClair), -1.0);
  planete(c, vers(p, large, -0.75, 1.42, 0.46), 0.2 * t, vec3(0.25, 0.6, 1.0), vec3(0.04, 0.16, 0.5), 2.4);
  planete(c, vers(p, large, -0.1, 1.62, 0.52), 0.035 * t, vec3(0.8), vec3(0.45), 3.0);
  fusee(c, p, large, 0.16, 19.0);
  fusee(c, p, large, 0.62, 31.0);

  // Un texte peut passer partout : la clarté du fond est plafonnée la nuit, et tenue haute le jour.
  if (uClair > 0.5) c = mix(vec3(0.953, 0.969, 0.988), c, 0.34);
  vec3 lin = pow(max(c, 0.0), vec3(2.2));
  float l = dot(lin, vec3(0.2126, 0.7152, 0.0722));
  if (uClair > 0.5) {
    c = pow(mix(lin, vec3(1.0), clamp((0.79 - l) / max(1.0 - l, 0.001), 0.0, 1.0)), vec3(1.0 / 2.2));
  } else {
    const float PLAFOND = 0.055;
    float tenu = l < PLAFOND * 0.5 ? l : PLAFOND * (1.0 - 0.5 * exp(-(l - PLAFOND * 0.5) / (PLAFOND * 0.9)));
    c = pow(min(lin * tenu / max(l, 0.0001), 1.0), vec3(1.0 / 2.2));
    // Une couleur ramenée à 1 peut dépasser : on garde la clarté voulue.
  }
  c += (hasard(gl_FragCoord.xy + fract(uTemps)) - 0.5) / 255.0;
  gl_FragColor = vec4(c, 1.0);
}`;
