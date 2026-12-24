/**
 * Une planète de rayon 1 vue depuis l'orbite, dessinée sur un seul triangle.
 * L'atmosphère est une diffusion simple : la profondeur traversée vers le soleil
 * vient de l'approximation de Chapman, ce qui évite une seconde boucle.
 */
export const aube = (complet: boolean) => /* glsl */ `
#define PAS ${complet ? 20 : 12}
#define OCTAVES ${complet ? 5 : 4}
precision highp float;

uniform vec2 uTaille;
uniform vec3 uSoleil;
uniform float uLever;     // 0 : soleil caché, 1 : soleil dégagé
uniform float uTemps;
uniform float uHorizon;   // hauteur de l'horizon à l'écran, 0 = centre
uniform float uFocale;
uniform float uRoulis;
uniform float uAltitude;
uniform float uGrand;      // taille du soleil, 1 = taille réelle
uniform vec3 uTeinte;     // couleur que prend la lumière

const float PI = 3.14159265;
const float H = 0.0048;               // épaisseur caractéristique de l'air
const float HAUT = 1.0 + H * 6.5;
const vec3 AIR = vec3(11.5, 20.0, 46.0);
const vec3 BRUME = vec3(6.0);

float hash(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
}
float hash3(vec3 p) {
  p = fract(p * 0.1031);
  p += dot(p, p.zyx + 31.32);
  return fract((p.x + p.y) * p.z);
}
float bruit(vec3 p) {
  vec3 i = floor(p), f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash3(i), hash3(i + vec3(1,0,0)), f.x), mix(hash3(i + vec3(0,1,0)), hash3(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash3(i + vec3(0,0,1)), hash3(i + vec3(1,0,1)), f.x), mix(hash3(i + vec3(0,1,1)), hash3(i + vec3(1,1,1)), f.x), f.y),
    f.z);
}
float fbm(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < OCTAVES; i++) {
    s += a * bruit(p);
    p = p * 2.03 + vec3(17.1, 9.2, 5.7);
    a *= 0.52;
  }
  return s;
}

// Épaisseur d'air entre un point et l'espace, en unités de H.
float chapman(float h, float c) {
  const float X = 1.0 / H;
  float r = sqrt(1.5708 * (X + h));
  if (c >= 0.0) return r / (r * c + 1.0) * exp(-h);
  float x0 = sqrt(max(0.0, 1.0 - c * c)) * (X + h);
  float dessous = min(X - x0, 30.0);
  return 2.0 * sqrt(1.5708 * x0) * exp(dessous) - r / (1.0 - r * c) * exp(-h);
}
vec3 filtre(float epaisseur) {
  return exp(-(AIR + BRUME * 0.4) * H * min(epaisseur, 400.0));
}

vec2 sphere(vec3 o, vec3 d, float r) {
  float b = dot(o, d), c = dot(o, o) - r * r, k = b * b - c;
  if (k < 0.0) return vec2(1e5, -1e5);
  k = sqrt(k);
  return vec2(-b - k, -b + k);
}

vec3 etoiles(vec3 d) {
  vec3 p = d * 130.0;
  vec3 c = floor(p);
  float h = hash3(c);
  if (h < 0.972) return vec3(0.0);
  vec3 o = vec3(hash3(c + 3.1), hash3(c + 7.7), hash3(c + 5.3)) * 0.6 + 0.2;
  float eclat = pow((h - 0.972) / 0.028, 5.0) * 1.6 + 0.07;
  float r = length(p - c - o);
  vec3 teinte = mix(vec3(1.0, 0.82, 0.66), vec3(0.76, 0.82, 1.0), hash3(c + 1.7));
  return teinte * eclat * smoothstep(0.16, 0.0, r);
}

vec3 sol(vec3 p, vec3 vue, float distance) {
  vec3 n = p;
  float jour = dot(n, uSoleil);
  vec3 q = p + vec3(uTemps * 0.0012, 0.0, uTemps * 0.0007);

  float terre = smoothstep(0.5, 0.56, fbm(q * 5.0 + 4.0));
  float voile = fbm(q * 9.0 + 2.2 * fbm(q * 4.0 + 1.0));
  float nuages = smoothstep(0.44, 0.66, voile);
  // Le relief des nuages accroche la lumière rasante.
  float relief = (voile - fbm((q + uSoleil * 0.012) * 9.0 + 2.2 * fbm(q * 4.0 + 1.0))) * 5.0;

  vec3 soleil = filtre(chapman(0.0, jour)) * 9.0;
  float direct = max(0.0, jour);
  vec3 base = mix(vec3(0.010, 0.013, 0.030), vec3(0.045, 0.036, 0.034), terre);
  vec3 c = base * soleil * direct;
  c += nuages * vec3(1.5, 1.35, 1.35) * soleil * max(0.0, direct + 0.03 + relief * 0.16) * smoothstep(-0.05, 0.06, jour);

  vec3 m = normalize(uSoleil - vue);
  c += soleil * (1.0 - terre) * (1.0 - nuages) * pow(max(0.0, dot(n, m)), 180.0) * 0.5 * smoothstep(0.0, 0.05, jour);

  // Villes : rares, groupées, seulement sur la nuit et sous un ciel dégagé.
  float nuit = smoothstep(0.03, -0.08, jour);
  if (nuit > 0.0 && terre > 0.0) {
    vec3 g = q * 520.0;
    vec3 cel = floor(g);
    vec3 centre = 0.3 + 0.4 * vec3(hash3(cel + 2.0), hash3(cel + 4.0), hash3(cel + 6.0));
    float groupe = smoothstep(0.52, 0.74, bruit(q * 26.0) * 0.6 + bruit(q * 70.0) * 0.4);
    float a = step(0.45, hash3(cel)) * pow(hash3(cel + 9.0), 2.0) * 1.8;
    float point = smoothstep(0.42, 0.0, length(fract(g) - centre));
    float loin = exp(-distance * 2.2);
    c += vec3(1.0, 0.56, 0.22) * (a * point * 2.4 + 0.10) * groupe * terre * nuit * (1.0 - nuages * 0.85) * loin * 0.8;
  }
  c += vec3(0.0016, 0.0015, 0.003) * (0.4 + nuages * 2.0);
  return c;
}

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * uTaille) / uTaille.y;
  float cr = cos(uRoulis), sr = sin(uRoulis);
  uv = mat2(cr, sr, -sr, cr) * uv;

  vec3 o = vec3(0.0, uAltitude, 0.0);
  float tangage = -acos(1.0 / uAltitude) - atan(uHorizon / uFocale);
  vec3 d = normalize(vec3(uv, -uFocale));
  float ct = cos(tangage), st = sin(tangage);
  d.yz = mat2(ct, st, -st, ct) * d.yz;

  vec2 air = sphere(o, d, HAUT);
  vec2 planete = sphere(o, d, 1.0);
  bool touche = planete.x > 0.0 && planete.x < 1e4;

  float angle = acos(clamp(dot(d, uSoleil), -1.0, 1.0));
  vec3 diffusee = vec3(0.0);
  vec3 passe = vec3(1.0);

  if (air.y > 0.0) {
    float a = max(air.x, 0.0);
    float b = touche ? planete.x : air.y;
    float pas = (b - a) / float(PAS);
    float t = a + pas * hash(gl_FragCoord.xy + fract(uTemps) * 61.0);
    float vue = 0.0;
    float mu = cos(angle);
    vec3 pAir = AIR * 0.06 * (1.0 + mu * mu);
    float g = 0.80;
    vec3 pBrume = BRUME * 0.08 * (1.0 - g * g) / pow(1.0 + g * g - 2.0 * g * mu, 1.5);
    for (int i = 0; i < PAS; i++) {
      vec3 p = o + d * t;
      float r = length(p);
      float h = max(0.0, (r - 1.0) / H);
      float dens = exp(-h) * pas;
      vue += dens / H;
      diffusee += dens * filtre(chapman(h, dot(p, uSoleil) / r) + vue - 0.5 * dens / H) * (pAir + pBrume);
      t += pas;
    }
    diffusee *= 5.0;
    passe = filtre(vue);
  }

  vec3 c;
  float disque = 0.0;
  if (touche) {
    vec3 p = o + d * planete.x;
    c = sol(normalize(p), d, planete.x) * passe;
  } else {
    // Un vrai corps : le cœur est presque blanc, le bord est de braise, et la surface bouillonne lentement.
    float bord = angle / (0.0100 * uGrand);
    disque = smoothstep(1.0, 0.985, bord);
    float coeur = sqrt(max(0.0, 1.0 - bord * bord));
    vec3 lieu = (d - uSoleil) * 900.0 / uGrand + uTemps * 0.05;
    float grain = bruit(lieu + 1.6 * bruit(lieu * 0.6 - uTemps * 0.08));
    grain = grain * 0.6 + 0.4 * bruit(lieu * 2.7 + uTemps * 0.1);
    vec3 feu = mix(vec3(2.1, 0.42, 0.03), vec3(4.2, 2.1, 0.75), smoothstep(0.05, 0.95, coeur + (grain - 0.5) * 0.75));
    c = feu * uTeinte * disque * passe;
    float eteint = smoothstep(0.05, 0.75, angle + (1.0 - uLever) * 0.7);
    c += etoiles(d) * passe * eteint * 0.8;
  }
  c += diffusee * mix(vec3(1.0), uTeinte, 0.75) * mix(0.24, 0.1, disque);
  angle = max(0.0, angle - 0.0095 * uGrand) / (1.0 + uGrand * 0.09);

  // Éblouissement : ce que l'objectif ajoute autour du soleil dégagé.
  c += uTeinte * uLever * mix(0.48, 0.05, disque) * (vec3(1.0, 0.70, 0.42) * 0.00055 / (angle * angle + 0.00035)
     + vec3(0.95, 0.36, 0.10) * 0.022 * exp(-angle * 7.0) + vec3(0.95, 0.30, 0.08) * 0.05 * exp(-angle * 20.0));

  // Pied de courbe : les noirs restent noirs malgré le voile.
  c = c * c / (c + 0.012);
  c = 1.0 - exp(-c * 1.25);
  c = mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.08);
  c = pow(max(c, 0.0), vec3(1.0 / 2.2));
  // Le noir du site est un violet très sombre, pas un noir pur.
  c = max(c, vec3(0.0)) * (1.0 - vec3(0.027, 0.024, 0.051)) + vec3(0.027, 0.024, 0.051);
  c += (hash(gl_FragCoord.xy + 7.0) - 0.5) / 160.0;
  gl_FragColor = vec4(c, 1.0);
}
`;
