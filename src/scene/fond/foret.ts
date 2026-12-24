import { commun } from "./commun";

/**
 * Le fond du mode caméléon : la forêt d'Amazonie. L'image est une forêt modelée et calculée en 3D
 * (`scripts/foret.py`). Descendre dans la page, c'est s'y enfoncer.
 */
export const foret = /* glsl */ `
${commun}
uniform float uPage;       // 0 : haut de la page, 1 : bas
uniform float uRapport;    // largeur / hauteur de l'image du fond
uniform sampler2D uForet, uFeuilles, uFaune;

float A;

/** Où regarder dans l'image du fond : elle couvre l'écran, et grandit quand on avance. */
vec2 vue(vec2 e) {
  vec2 part = A > uRapport ? vec2(1.0, uRapport / A) : vec2(A / uRapport, 1.0);
  float zoom = 1.05 + 0.45 * uPage;
  vec2 marge = 0.5 - 0.5 * part / zoom;
  return 0.5 + vec2(0.0, clamp(0.03 * uPage, -marge.y, marge.y)) + (e - 0.5) * part / zoom;
}
vec3 decor(vec2 e) {
  // Le vent : les feuillages bougent, pas les troncs du bas.
  e += 0.0016 * vec2(sin(uTemps * 0.9 + e.y * 23.0), cos(uTemps * 0.7 + e.x * 19.0)) * bruit(e * 6.0 + uTemps * 0.12);
  return lineaire(texture2D(uForet, vue(e)).rgb);
}

/** Une planche de vraies photos détourées, 1280 × 1168. Chaque animal : x, y, largeur, hauteur. */
const vec2 PLANCHE = vec2(1280.0, 1168.0);
vec2 trouve;
float eclat;
float bord;

/** Si le point tombe sur l'animal, retient où le lire dans la planche. q : 0 à 1 dans son cadre. La lumière corrige la photo : elles n'ont pas été prises au même jour. */
void animal(vec2 q, vec4 cadre, float lumiere) {
  if (q.x > 0.0 && q.x < 1.0 && q.y > 0.0 && q.y < 1.0) {
    trouve = (cadre.xy + 0.5 + q * (cadre.zw - 1.0)) / PLANCHE;
    eclat = lumiere;
    // Au bord du cadre, la carte graphique se trompe de finesse et tracerait un trait.
    vec2 b = min(q, 1.0 - q);
    bord = smoothstep(0.004, 0.02, min(b.x, b.y));
  }
}
/** La forêt se répète toutes les trois hauteurs d'écran : l'animal posé à y revient sur une longue page. */
float etage(float y) { return mod(y - uDescente * 0.40 + 0.9, 3.0) - 0.9; }

/** Les animaux, à mi-distance. p.x part du bord gauche, en hauteurs d'écran. */
vec4 faune(vec2 p, vec2 pixel) {
  trouve = vec2(-1.0);
  eclat = 1.0;
  bord = 0.0;
  float t = uTemps, l, fil = 0.0;
  // Les feuilles proches cachent le départ des branches : les animaux se tiennent un peu en retrait du bord.
  float droite = A - (A > 1.0 ? 0.10 : 0.0);

  // Deux aras sur une branche venue de la droite, qui plie un peu.
  l = min(0.66, A * 0.98);
  vec2 q = vec2((p.x - droite) / l + 1.0, (p.y - etage(0.40)) / (l * 0.7128));
  q.y += 0.010 * sin(t * 0.8) * (1.0 - q.x);
  animal(q, vec4(0.0, 0.0, 940.0, 670.0), 0.62);

  // Une néphile au bout de son fil.
  l = min(0.19, A * 0.34);
  float haut = etage(1.12) + 0.02 * sin(t * 0.23), balance = 0.012 * sin(t * 0.7) * (p.y - haut + 0.5);
  float x0 = A * (A > 1.0 ? 0.20 : 0.42) + balance;
  q = vec2((p.x - x0) / l + 0.40, (p.y - haut) / (l * 1.563));
  animal(q, vec4(1000.0, 0.0, 270.0, 422.0), 1.8);
  if (p.y < haut + l * 0.36 && p.y > haut - 0.75) fil = 0.35 * smoothstep(1.2 * pixel.y, 0.0, abs(p.x - x0)) * smoothstep(haut - 0.75, haut - 0.3, p.y);

  // Un toucan, à gauche, sur sa branche.
  l = min(0.42, A * 0.74);
  q = vec2((p.x - (A > 1.0 ? 0.10 : A * 0.22)) / l, (p.y - etage(1.78)) / (l * 0.8128));
  q.y += 0.012 * sin(t * 0.9 + 2.0) * q.x;
  animal(q, vec4(0.0, 670.0, 470.0, 382.0), 0.62);

  // Un boa émeraude pend à droite : la tête cherche, les anneaux ne bougent pas.
  l = min(0.44, A * 0.78);
  q = vec2((p.x - droite) / l + 1.0, (p.y - etage(2.45)) / (l * 1.0383));
  q.x += 0.030 * sin(t * 0.55) * smoothstep(0.45, 1.0, q.y);
  animal(q, vec4(480.0, 670.0, 470.0, 488.0), 0.24);

  // Un morpho traverse l'écran de temps en temps. Ses ailes battent par à-coups.
  float vol = mod(t, 26.0) / 15.0;
  if (vol < 1.0) {
    l = min(0.085, A * 0.15);
    vec2 lieu = vec2(mix(-0.1, A + 0.1, vol), 0.42 + 0.16 * sin(vol * 9.0) + 0.05 * sin(t * 2.6));
    float pente = 0.35 + 0.25 * sin(vol * 9.0 + 1.0), c = cos(pente), s = sin(pente);
    vec2 d = p - lieu;
    d = vec2(d.x * c + d.y * s, d.y * c - d.x * s);
    float aile = mix(1.0, 0.22 + 0.78 * abs(cos(t * 11.0)), smoothstep(-0.3, 0.2, sin(t * 1.9)));
    animal(vec2(0.48 + d.x / (l * aile), 0.5 + d.y / (l * 0.6545)), vec4(955.0, 670.0, 320.0, 209.0), 0.55);
  }

  vec4 f = texture2D(uFaune, max(trouve, 0.0));
  // Le contour est rogné : sans cela, un liseré clair trahit le détourage.
  float a = smoothstep(0.30, 0.90, f.a) * bord;
  return vec4(mix(vec3(0.55, 0.6, 0.5), lineaire(f.rgb) * eclat, step(0.01, a)), max(a, fil));
}

void main() {
  vec2 e = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y) / uTaille;
  A = uTaille.x / uTaille.y;
  vec2 p = vec2((e.x - 0.5) * A, e.y);
  float nuit = 1.0 - uClair;

  vec3 c = decor(e);
  vec4 bete = faune(vec2(e.x * A, e.y), 1.0 / uTaille.yy);
  // Dans la même lumière que les feuilles : plus claire en haut, voilée par l'air humide.
  c = mix(c, mix(bete.rgb * mix(1.0, 0.7, e.y), vec3(0.10, 0.13, 0.07), 0.03), bete.a);
  // Les rayons percent la canopée et se déplacent avec les feuilles.
  float biais = p.x + p.y * 0.55;
  float rayon = smoothstep(0.45, 0.85, bruit(vec2(biais * 7.0, uTemps * 0.10)) * 0.7 + bruit(vec2(biais * 19.0, 4.0 - uTemps * 0.16)) * 0.3);
  float brume = nuage(vec2(p.x * 1.6 - uTemps * 0.018, p.y * 3.0 + uDescente * 0.12));
  c += vec3(1.0, 0.80, 0.42) * rayon * (1.0 - e.y * 0.8) * 0.085 * (0.4 + brume);
  c = mix(c, vec3(0.30, 0.42, 0.26), smoothstep(0.42, 0.85, brume) * 0.10 * (0.4 + e.y));

  // Des feuilles toutes proches, de chaque côté, qui défilent plus vite que le fond.
  float cote = e.x < 0.5 ? 0.0 : 1.0;
  float t = clamp(A * 0.75, 0.62, 1.15);
  float x = (cote > 0.5 ? (1.0 - e.x) : e.x) * A / t;
  float balance = 0.010 * sin(uTemps * 0.6 + e.y * 3.0 + cote * 2.0) * x * 3.0;
  float y = (e.y + uDescente * 0.55) / t * 0.75 + balance;
  if (x < 0.66) {
    float ou = x * 0.75 - 0.012 + balance;
    vec4 f = texture2D(uFeuilles, vec2(cote > 0.5 ? 1.0 - ou : ou, y), 1.6);
    // Sur un téléphone, les deux côtés se touchent : on fond les feuilles avant le milieu.
    f.a *= smoothstep(0.5, 0.45, min(e.x, 1.0 - e.x));
    c = mix(c, lineaire(f.rgb) * 0.42, f.a);
    bete.a *= 1.0 - f.a;
  }

  // La nuit : la lune remplace le soleil, et les lucioles s'allument.
  if (nuit > 0.5) {
    float l = clarte(c);
    c = mix(vec3(l), c, 1.15) * mix(smoothstep(-0.02, 0.22, l) * vec3(0.30, 0.52, 0.36), vec3(0.40, 0.46, 0.44), bete.a);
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
