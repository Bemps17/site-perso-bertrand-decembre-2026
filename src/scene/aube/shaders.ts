/**
 * Une planète de rayon 1 vue depuis l'orbite, dessinée sur un seul triangle.
 * L'atmosphère est une diffusion simple : la profondeur traversée vers le soleil
 * vient de l'approximation de Chapman, ce qui évite une seconde boucle.
 */
export const aube = (complet: boolean) => /* glsl */ `
#define PAS ${complet ? 20 : 12}
#define OCTAVES ${complet ? 5 : 4}
#define BOUCLES ${complet ? 5 : 3}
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
uniform vec4 uTexte;      // cadre des textes, en pixels : la couronne s'efface autour
uniform vec3 uTeinte;     // couleur du métier montré : elle ne touche que le bas de l'écran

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

// Des filaments de feu : le bruit se tord lui-même, comme un gaz qui bout.
float veine(vec3 p) { return 1.0 - abs(2.0 * bruit(p) - 1.0); }

/** L'étoile et ce qui en sort. l : position autour de son centre, 1 = son bord. disque : 1 sur l'astre, 0 autour. */
vec3 etoile(vec2 l, out float disque) {
  float r = length(l), t = uTemps;
  disque = smoothstep(1.0, 0.975, r);
  vec3 c = vec3(0.0);

  if (r < 1.0) {
    float z = sqrt(1.0 - r * r), a = t * 0.03;
    vec3 n = vec3(l.x * cos(a) + z * sin(a), l.y, z * cos(a) - l.x * sin(a));
    float bouillon = fbm(n * 2.6 + 2.4 * fbm(n * 2.1 + vec3(0.0, t * 0.05, t * 0.03)));
    float reseau = pow(veine(n * 5.5 + bouillon * 3.0 + t * 0.06), 3.0);
    float grain = veine(n * 15.0 + bouillon * 5.0 - t * 0.16);
    float chaleur = smoothstep(0.30, 0.72, bouillon) * 0.62 + reseau * 0.34 + grain * 0.16;
    c = mix(vec3(0.16, 0.008, 0.0), vec3(1.25, 0.17, 0.008), smoothstep(0.08, 0.42, chaleur));
    c = mix(c, vec3(3.2, 1.05, 0.10), smoothstep(0.40, 0.72, chaleur));
    c = mix(c, vec3(7.0, 4.6, 1.9), smoothstep(0.72, 1.05, chaleur));
    // Le bord s'embrase : on y voit la couronne par la tranche.
    c += vec3(2.0, 0.55, 0.06) * pow(r, 7.0);
  }

  float dehors = max(0.0, r - 1.0);
  vec2 sens = l / max(r, 0.001);
  float rayons = fbm(vec3(sens * 3.4, dehors * 1.1 - t * 0.10));
  float fins = veine(vec3(sens * 11.0, dehors * 2.0 - t * 0.22));
  vec3 couronne = vec3(1.5, 0.36, 0.05) * exp(-dehors * 3.4) * (0.10 + 2.6 * rayons * rayons * (0.45 + 0.75 * fins));
  couronne += vec3(3.0, 1.0, 0.18) * exp(-dehors * 22.0) * 0.9;

  // Les protubérances : des boucles de gaz qui montent, puis retombent.
  for (int i = 0; i < BOUCLES; i++) {
    float k = float(i), phase = t / (13.0 + k * 3.1) + k * 0.37 + 0.18;
    float tour = floor(phase), vie = sin(PI * fract(phase));
    float ou = k * 6.2832 / float(BOUCLES) + 1.0 + hash(vec2(k, tour)) * 1.3;
    vec2 pied = vec2(cos(ou), sin(ou));
    vec2 q = l - pied * 0.97;
    q = vec2(dot(q, vec2(-pied.y, pied.x)), dot(q, pied) / 1.35);
    float remous = bruit(vec3(l * 7.0, t * 0.35 + k)) - 0.5;
    float taille = (0.15 + 0.17 * hash(vec2(tour, k + 3.0))) * vie;
    float fil = abs(length(q) - taille * (1.0 + remous * 0.55));
    float brin = exp(-fil * fil / 0.0011) + 0.45 * exp(-fil * fil / 0.009);
    couronne += vec3(4.2, 0.95, 0.12) * brin * vie * (0.45 + 1.1 * veine(vec3(l * 13.0, t * 0.5)));
  }

  // De temps en temps, une éruption : une gerbe part du bord et se perd dans l'espace.
  float compte = t / 9.0 + 0.62, coup = floor(compte), vol = fract(compte);
  float cap = 0.5 + 2.2 * hash(vec2(coup, 5.0));
  float ecart = acos(clamp(dot(sens, vec2(cos(cap), sin(cap))), -1.0, 1.0));
  ecart += (bruit(vec3(l * 3.5, t * 0.4)) - 0.5) * 0.30;
  float large = 0.09 + 0.20 * vol, front = 1.0 + 1.5 * sqrt(vol);
  float gerbe = exp(-ecart * ecart / (large * large)) * smoothstep(front, front - 0.5, r) * smoothstep(0.0, 0.06, vol) * pow(1.0 - vol, 1.4);
  couronne += vec3(4.5, 1.35, 0.22) * gerbe * (0.25 + 1.5 * pow(fbm(vec3(l * 5.0 - sens * t * 1.1, t * 0.2)), 1.5));

  return c * disque + couronne * (1.0 - disque) * smoothstep(3.4, 1.6, r);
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
  // 0 sur les textes, 1 plus loin : la lumière leur laisse la place.
  vec2 px = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
  float loinTexte = length(max(max(uTexte.xy - px, px - uTexte.zw), 0.0)) / uTaille.y;
  if (touche) {
    vec3 p = o + d * planete.x;
    c = sol(normalize(p), d, planete.x) * passe;
  } else {
    c = vec3(0.0);
    float rayon = 0.0100 * uGrand;
    if (angle < rayon * 3.4) {
      vec3 droite = normalize(cross(uSoleil, vec3(0.0, 1.0, 0.0)));
      vec3 ecart = d - uSoleil;
      c = etoile(vec2(dot(ecart, droite), dot(ecart, cross(droite, uSoleil))) / rayon, disque) * passe * uLever;
      c *= mix(0.12, 1.0, max(disque, smoothstep(0.0, 0.045, loinTexte)));
    }
    float eteint = smoothstep(0.05, 0.75, angle + (1.0 - uLever) * 0.7);
    c += etoiles(d) * passe * eteint * 0.8;
  }
  c += diffusee * mix(0.24, 0.02, disque);
  angle = max(0.0, angle - 0.0095 * uGrand) / (1.0 + uGrand * 0.09);

  // Éblouissement : ce que l'objectif ajoute autour du soleil dégagé.
  c += uLever * mix(0.30, 0.0, disque) * mix(0.35, 1.0, smoothstep(-0.02, 0.2, loinTexte)) * (vec3(1.0, 0.70, 0.42) * 0.00055 / (angle * angle + 0.00035)
     + vec3(0.95, 0.36, 0.10) * 0.022 * exp(-angle * 7.0) + vec3(0.95, 0.30, 0.08) * 0.05 * exp(-angle * 20.0));

  // Le métier choisi colore la nuit d'en bas, jamais le ciel.
  float dessous = smoothstep(0.04, 0.42, uHorizon - uv.y);
  c = mix(c, c * uTeinte * 1.4 + uTeinte * uTeinte * vec3(0.018, 0.016, 0.019) * dessous, dessous);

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
