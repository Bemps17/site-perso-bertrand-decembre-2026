import { commun } from "./commun";

/**
 * Le fond du mode caméléon : la forêt d'Amazonie. L'image est une forêt modelée et calculée en 3D
 * (`scripts/foret.py`). Descendre dans la page, c'est s'y enfoncer. Par endroits, la peau du caméléon
 * se devine : chaque écaille prend la couleur de ce qu'elle cache.
 */
export const foret = /* glsl */ `
${commun}
uniform float uPage;       // 0 : haut de la page, 1 : bas
uniform float uEveil;      // 0 : que des écailles, 1 : la forêt est là
uniform float uEcaille;    // taille d'une écaille, en part de la hauteur
uniform float uRapport;    // largeur / hauteur de l'image du fond
uniform sampler2D uForet, uFeuilles;

float A;

/** Où regarder dans l'image du fond : elle couvre l'écran, et grandit quand on avance. */
vec2 vue(vec2 e) {
  vec2 part = A > uRapport ? vec2(1.0, uRapport / A) : vec2(A / uRapport, 1.0);
  float zoom = 1.05 + 0.45 * uPage;
  vec2 marge = 0.5 - 0.5 * part / zoom;
  return 0.5 + vec2(0.0, clamp(0.03 * uPage, -marge.y, marge.y)) + (e - 0.5) * part / zoom;
}
vec3 decor(vec2 e, float flou) {
  // Le vent : les feuillages bougent, pas les troncs du bas.
  e += 0.0016 * vec2(sin(uTemps * 0.9 + e.y * 23.0), cos(uTemps * 0.7 + e.x * 19.0)) * bruit(e * 6.0 + uTemps * 0.12);
  return lineaire(texture2D(uForet, vue(e), flou).rgb);
}

void main() {
  vec2 e = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y) / uTaille;
  A = uTaille.x / uTaille.y;
  vec2 p = vec2((e.x - 0.5) * A, e.y);
  float nuit = 1.0 - uClair;

  vec3 c = decor(e, 0.0);
  // Les rayons percent la canopée et se déplacent avec les feuilles.
  float biais = p.x + p.y * 0.55;
  float rayon = smoothstep(0.45, 0.85, bruit(vec2(biais * 7.0, uTemps * 0.10)) * 0.7 + bruit(vec2(biais * 19.0, 4.0 - uTemps * 0.16)) * 0.3);
  float brume = nuage(vec2(p.x * 1.6 - uTemps * 0.018, p.y * 3.0 + uDescente * 0.12));
  c += vec3(1.0, 0.80, 0.42) * rayon * (1.0 - e.y * 0.8) * 0.085 * (0.4 + brume);
  c = mix(c, vec3(0.30, 0.42, 0.26), smoothstep(0.42, 0.85, brume) * 0.10 * (0.4 + e.y));

  // La peau, en grandes taches qui glissent. Au lever du rideau, elle couvre tout.
  vec2 lieu = vec2(p.x, p.y + uDescente * 0.30) / uEcaille;
  vec2 cellule = floor(lieu), centre = vec2(0.0);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 k = cellule + vec2(float(x), float(y));
    vec2 s = k + 0.5 + 0.34 * (vec2(hasard(k), hasard(k + 41.0)) * 2.0 - 1.0);
    float d = length(lieu - s);
    if (d < d1) { d2 = d1; d1 = d; centre = s; } else if (d < d2) d2 = d;
  }
  float h = hasard(floor(centre) + 7.0);
  vec2 pose = centre * uEcaille;
  float tache = nuage(pose * vec2(1.5, 1.1) + vec2(uTemps * 0.018, 11.0));
  float haut = smoothstep(1.7, 0.7, pose.y - uDescente * 0.30 + uDescente * 0.9);
  float bord = smoothstep(0.30, 0.5, abs(pose.x) / A);
  float peau = smoothstep(0.50, 0.60, tache + 0.20 * bord + 0.22 * haut + 0.07 * (h - 0.5) - 0.06);
  float ouvre = smoothstep(0.0, 0.25, uEveil * 1.25 - length(vec2(pose.x, pose.y - uDescente * 0.30 - 0.5)) * 0.55 / max(A, 1.0) - h * 0.15);
  peau = max(peau, 1.0 - ouvre);
  if (peau > 0.0) {
    vec2 ecran = vec2(pose.x / A + 0.5, pose.y - uDescente * 0.30);
    vec3 r = decor(ecran, 3.0) * 1.25 + vec3(0.004, 0.022, 0.006);
    float bande = sin((pose.x * 0.8 + pose.y) * 8.0 + tache * 9.0 - uTemps * 0.25);
    r = mix(r, vec3(0.0, 0.13, 0.12), smoothstep(0.35, 0.95, -bande) * 0.5);
    r = mix(r, vec3(0.20, 0.25, 0.01), smoothstep(0.55, 0.95, bande) * 0.55);
    r *= 0.75 + 0.5 * h;
    vec2 pente = (lieu - centre) * 1.3 * smoothstep(0.0, 0.6, d1);
    float l = max(0.0, dot(normalize(vec3(pente, 0.8)), normalize(vec3(-0.45, -0.7, 0.75))));
    r *= 0.18 + 1.25 * l * l;
    r += (0.05 + r) * pow(l, 26.0) * 0.6;
    r *= mix(0.10, 1.0, smoothstep(0.02, 0.24, d2 - d1));
    // Une écaille pousse depuis son centre.
    c = mix(c, r, smoothstep(0.0, 0.12, peau * 1.1 - d1) * 0.94);
  }

  // Des feuilles toutes proches, de chaque côté, qui défilent plus vite que le fond.
  float cote = e.x < 0.5 ? 0.0 : 1.0;
  float t = clamp(A * 0.75, 0.62, 1.15);
  float x = (cote > 0.5 ? (1.0 - e.x) : e.x) * A / t;
  float balance = 0.010 * sin(uTemps * 0.6 + e.y * 3.0 + cote * 2.0) * x * 3.0;
  float y = (e.y + uDescente * 0.55) / t * 0.75 + balance;
  if (x < 0.66) {
    float ou = x * 0.75 - 0.012 + balance;
    vec4 f = texture2D(uFeuilles, vec2(cote > 0.5 ? 1.0 - ou : ou, y), 1.6);
    c = mix(c, lineaire(f.rgb) * 0.42, f.a);
  }

  // La nuit : la lune remplace le soleil, et les lucioles s'allument.
  if (nuit > 0.5) {
    float l = clarte(c);
    c = mix(vec3(l), c, 1.15) * smoothstep(-0.02, 0.22, l) * vec3(0.30, 0.52, 0.36);
    for (int i = 0; i < 2; i++) {
      float maille = i == 0 ? 0.21 : 0.13;
      vec2 q = vec2(p.x, p.y + uDescente * (i == 0 ? 0.42 : 0.24)) / maille, n = floor(q);
      float g = hasard(n + float(i) * 31.0);
      if (g > 0.62) {
        vec2 vol = 0.5 + 0.26 * vec2(sin(uTemps * (0.35 + g * 0.4) + g * 50.0), cos(uTemps * (0.28 + g * 0.5) + g * 90.0));
        float d = length(q - n - vol) * maille;
        float pulse = pow(0.5 + 0.5 * sin(uTemps * (0.7 + g) + g * 70.0), 3.0);
        c += vec3(0.80, 1.0, 0.22) * pulse * (exp(-d * d * 260000.0) * 1.2 + 0.02 * exp(-d * 95.0) * smoothstep(0.24 * maille, 0.0, d));
      }
    }
  }
  float lueur = smoothstep(0.30, 0.8, clarte(c)) * nuit;
  c = mix(plafonner(c, mix(0.12, 0.09, nuit)), plafonner(c, 0.5), lueur);
  gl_FragColor = sortir(c);
}
`;
