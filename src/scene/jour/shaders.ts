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

  vec3 bas = vec3(1.0, 0.90, 0.78);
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
  // Le métier choisi colore les nuages d'en bas, jamais le ciel.
  c *= mix(vec3(1.0), mix(vec3(1.0), uTeinte / max(uTeinte.r, max(uTeinte.g, uTeinte.b)), 0.42), smoothstep(0.08, 0.5, uHorizon - q.y));
  c += (hash(gl_FragCoord.xy) - 0.5) / 200.0;
  gl_FragColor = vec4(c, 1.0);
}
`;
