/** Ce que partagent les deux fonds du site : le hasard, le bruit, et la clarté tenue pour que les textes se lisent. */
export const commun = /* glsl */ `
precision highp float;
uniform vec2 uTaille;
uniform float uTemps;
uniform float uDescente;  // écrans parcourus
uniform float uClair;

float hasard(vec2 p) {
  vec3 q = fract(vec3(p.xyx) * 0.1031);
  q += dot(q, q.yzx + 33.33);
  return fract((q.x + q.y) * q.z);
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
float clarte(vec3 c) { return dot(c, vec3(0.2126, 0.7152, 0.0722)); }

/** Ramène les zones claires sous le plafond, en douceur. Couleurs linéaires. */
vec3 plafonner(vec3 c, float plafond) {
  float l = clarte(c), genou = plafond * 0.45;
  float tenu = l < genou ? l : genou + (plafond - genou) * (1.0 - exp(-(l - genou) / (plafond - genou)));
  return c * tenu / max(l, 0.0001);
}
vec3 lineaire(vec3 c) { return pow(c, vec3(2.2)); }
vec4 sortir(vec3 c) {
  return vec4(pow(clamp(c, 0.0, 1.0), vec3(1.0 / 2.2)) + (hasard(gl_FragCoord.xy + fract(uTemps) * 61.0) - 0.5) / 160.0, 1.0);
}
`;
