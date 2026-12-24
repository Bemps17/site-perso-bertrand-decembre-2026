/**
 * Le mode caméléon : la peau de l'animal vue de tout près, avec son œil là où l'astre se lève.
 * Elle se pose écaille par écaille, à partir de l'œil, sur le décor du jour ou de la nuit.
 */
export const peau = /* glsl */ `
precision highp float;
uniform vec2 uTaille;
uniform float uTemps;
uniform float uEcaille;   // taille d'une écaille, en pixels
uniform vec2 uOeil;       // centre de l'œil, y vers le bas
uniform float uRayon;     // rayon de l'œil
uniform vec2 uRegard;     // où il regarde, -1 à 1
uniform float uPaupiere;  // 1 : ouvert, 0 : fermé
uniform float uEveil;     // 0 : rien, 1 : toute la peau
uniform vec4 uTexte;      // cadre des textes, à garder sombre
uniform vec2 uDoigt;
uniform vec3 uTeinte;

const float PI = 3.14159265;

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

/** La robe : des verts de forêt, traversés de bandes turquoise, citron et orange. */
vec3 robe(vec2 lieu, float chaud) {
  float onde = bruit(lieu * 2.6 + uTemps * 0.05) + 0.5 * bruit(lieu * 6.0 - uTemps * 0.08);
  float bande = sin((lieu.x * 0.75 + lieu.y) * 9.0 + onde * 5.0 - uTemps * 0.35);
  vec3 c = mix(vec3(0.004, 0.075, 0.035), vec3(0.015, 0.30, 0.075), smoothstep(0.35, 1.05, onde));
  c = mix(c, vec3(0.0, 0.27, 0.30), smoothstep(0.2, 0.95, -bande) * 0.85);
  c = mix(c, vec3(0.42, 0.50, 0.01), smoothstep(0.45, 0.85, bande) * 0.9);
  return mix(c, vec3(1.0, 0.36, 0.01), clamp(smoothstep(0.80, 0.97, bande) * 0.9 + chaud, 0.0, 1.0));
}

void main() {
  vec2 px = vec2(gl_FragCoord.x, uTaille.y - gl_FragCoord.y);
  vec2 o = (px - uOeil) / uRayon;
  float r = length(o);
  float loin = length(max(uOeil, uTaille - uOeil));

  // Autour de l'œil, les écailles se rangent en anneaux ; ailleurs, elles se serrent au hasard.
  bool tourelle = r < 1.75;
  vec2 p = tourelle ? vec2(atan(o.y, o.x) / PI * 13.0 + 13.0, r * 4.6 - uPaupiere * 0.2) : px / uEcaille;
  vec2 cellule = floor(p), centre = vec2(0.0);
  float d1 = 9.0, d2 = 9.0;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 k = cellule + vec2(float(x), float(y));
    vec2 graine = tourelle ? vec2(mod(k.x, 26.0), k.y) : k;
    vec2 s = k + 0.5 + (tourelle ? 0.16 : 0.34) * (vec2(hash(graine), hash(graine + 41.0)) * 2.0 - 1.0);
    if (tourelle) s.x += mod(k.y, 2.0) * 0.5;
    float d = length(p - s);
    if (d < d1) { d2 = d1; d1 = d; centre = s; } else if (d < d2) d2 = d;
  }
  vec2 rang = tourelle ? vec2(mod(floor(centre.x), 26.0), floor(centre.y)) : floor(centre);
  float hasard = hash(rang + 7.0);
  float bord = smoothstep(0.02, 0.26, d2 - d1);

  // Chaque écaille n'a qu'une couleur, comme sur l'animal. Le doigt la réchauffe.
  vec2 pose = tourelle ? px : centre * uEcaille;
  float chaud = 0.75 * exp(-pow(length(pose - uDoigt) / (uEcaille * 4.5), 2.0));
  vec3 c = robe(pose / uTaille.y, chaud) * (0.8 + 0.45 * hasard);

  float dessous = smoothstep(uOeil.y + uRayon * 2.0, uTaille.y, pose.y);
  c = mix(c, dot(c, vec3(0.4, 0.8, 0.4)) * uTeinte * uTeinte * 0.8, dessous * 0.6);

  vec2 pente = (p - centre) * 1.3 * smoothstep(0.0, 0.6, d1);
  if (tourelle) {
    // La tourelle est un cône : elle a son volume, et suit le regard.
    pente = pente.y * normalize(o + 0.001) + pente.x * vec2(-o.y, o.x) / max(r, 0.001) * 0.8 + o * 0.42 * smoothstep(1.75, 1.0, r);
    c = mix(c, vec3(0.62, 0.50, 0.03) * (0.7 + 0.5 * hasard), smoothstep(1.7, 0.7, r) * 0.65);
  }
  float l = max(0.0, dot(normalize(vec3(pente, 0.8)), normalize(vec3(-0.45, -0.7, 0.75))));
  c *= 0.16 + 1.15 * l * l;
  c += (0.12 + c) * pow(l, 30.0) * 0.55;
  c *= mix(0.05, 1.0, bord);
  // Un pli d'ombre entre la tourelle et le reste de la peau.
  c *= mix(0.12, 1.0, smoothstep(0.0, 0.34, abs(r - 1.75)));

  // L'œil : un iris d'or et de braise, une pupille noire, et la paupière ronde du caméléon.
  float ouverture = 0.74;
  vec2 paupiere = vec2(o.x, o.y / max(uPaupiere, 0.03));
  float fente = length(paupiere);
  if (fente < ouverture + 0.12) {
    c = mix(c, vec3(0.10, 0.045, 0.01), smoothstep(ouverture + 0.12, ouverture, fente));
    vec2 g = (o - uRegard * 0.21) / 0.60;
    float i = length(g), a = atan(g.y, g.x);
    float fibres = bruit(vec2(a * 9.0, i * 3.0)) * 0.6 + bruit(vec2(a * 22.0, i * 5.0 + 9.0)) * 0.4;
    vec3 iris = mix(vec3(1.0, 0.62, 0.05), vec3(0.75, 0.13, 0.0), smoothstep(0.35, 1.0, i + (fibres - 0.5) * 0.5));
    iris *= 0.65 + 0.75 * fibres;
    iris += vec3(1.0, 0.8, 0.25) * exp(-pow((i - 0.47) / 0.07, 2.0)) * 0.6;
    float pupille = 0.38 + 0.03 * sin(uTemps * 0.9);
    iris *= smoothstep(pupille, pupille + 0.05, i) * smoothstep(1.25, 0.8, i);
    iris *= 0.45 + 0.75 * smoothstep(-0.7, 0.3, o.y);
    iris += vec3(1.0, 0.97, 0.9) * smoothstep(0.13, 0.09, length(o - vec2(-0.20, -0.22)));
    iris += vec3(0.5, 0.7, 0.8) * smoothstep(0.07, 0.03, length(o - vec2(0.20, 0.21))) * 0.6;
    c = mix(c, iris, smoothstep(ouverture, ouverture - 0.03, fente));
  }

  // Sous les textes et sous la barre, la peau reste dans l'ombre.
  vec2 hors = max(max(uTexte.xy - px, px - uTexte.zw), 0.0);
  float ombre = exp(-dot(hors, hors) / (uEcaille * uEcaille * 22.0)) * smoothstep(0.75, 1.3, r);
  c = mix(c, min(c * 0.34, vec3(0.07)), ombre);
  c *= mix(0.55, 1.0, smoothstep(1.25, 0.25, length((px - uOeil) / uTaille.y)));

  c = 1.0 - exp(-c * 1.9);
  c = max(mix(vec3(dot(c, vec3(0.3, 0.55, 0.15))), c, 1.25), 0.0);
  c = pow(c, vec3(1.0 / 2.2));

  // L'onde de pose : une écaille gonfle, brille, puis reste.
  float part = tourelle ? uRayon * 0.4 * r : length(pose - uOeil);
  float age = (uEveil * 1.45 - part / loin - hasard * 0.12) / 0.16;
  float a = age >= 1.0 ? 1.0 : smoothstep(0.0, 0.12, age * 1.1 - d1);
  c += vec3(1.0, 0.6, 0.15) * smoothstep(1.7, 0.6, age) * 0.7;
  gl_FragColor = vec4(min(c, 1.0), 1.0) * a;
}
`;
