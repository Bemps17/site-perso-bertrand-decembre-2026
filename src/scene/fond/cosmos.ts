import { commun } from "./commun";

/**
 * Le fond de tout le site : de vraies photos de Hubble et de James Webb (crédits dans src/content/legal.ts).
 * Le ciel est loin et bouge à peine. Les astres sont tous sur un même plan, rangés sur une colonne qui
 * monte quand on descend dans la page : ils ne peuvent donc jamais se croiser ni se superposer.
 */
export const cosmos = /* glsl */ `
${commun}
uniform float uPlace;        // 0 : la scène du soleil est devant, les astres lui laissent le ciel
uniform sampler2D uNebuleuse, uGalaxie, uSaturne, uJupiter, uLune;

const float COLONNE = 5.2;
const float VITESSE = 0.42;
const float RAPPORT_SATURNE = 2.260;

/** Position par rapport à un astre : x en part de la demi-largeur, y en écrans sur la colonne. */
vec2 vers(vec2 p, float large, float x, float y) {
  float h = p.y + uDescente * VITESSE - y;
  return vec2(p.x - x * large, mod(h + COLONNE * 0.5, COLONNE) - COLONNE * 0.5);
}
vec2 tourner(vec2 p, float a) { float c = cos(a), s = sin(a); return vec2(c * p.x - s * p.y, s * p.x + c * p.y); }

/** Une planète vraie : sa carte enroulée sur une boule, le soleil d'un côté, la nuit de l'autre. xyz : couleur, w : présence. */
vec4 planete(sampler2D carte, vec2 q, float r, float tour, float penche, vec3 soleil, float haut) {
  float d = length(q);
  if (d > r * 1.01) return vec4(0.0);
  vec2 u = tourner(q / r, penche);
  float z = sqrt(max(0.0, 1.0 - dot(u, u)));
  vec2 ou = vec2(atan(u.x, z) / 6.28318 + tour, 0.5 - asin(clamp(-u.y, -1.0, 1.0)) / 3.14159 * haut);
  vec3 s = lineaire(texture2D(carte, ou).rgb);
  vec3 n = vec3(q / r, z);
  float jour = smoothstep(-0.12, 0.75, dot(n, soleil));
  s *= jour * mix(0.35, 1.0, pow(z, 0.45));
  return vec4(s, smoothstep(r * 1.004, r * 0.992, d));
}

/** Des points nets, d'un pixel ou deux. Beaucoup de faibles, très peu de vives, comme dans le vrai ciel. */
vec3 etoiles(vec2 p, float n, float part, float rang) {
  vec2 q = p * n, i = floor(q);
  float h = hasard(i + rang * 57.0);
  if (h > part) return vec3(0.0);
  vec2 ou = 0.15 + 0.7 * vec2(hasard(i + 11.0), hasard(i + 23.0));
  float d = length(q - i - ou) / n * uTaille.y;
  float force = pow(hasard(i + 71.0), 5.0 - rang * 1.2);
  float rayon = uTaille.y / 900.0 * (0.62 + force * (0.5 + rang * 0.35));
  float scintille = 0.8 + 0.2 * sin(uTemps * (1.0 + 2.0 * h) + h * 90.0);
  vec3 teinte = mix(vec3(1.0, 0.76, 0.52), vec3(0.66, 0.80, 1.0), smoothstep(0.15, 0.7, hasard(i + 37.0)));
  float halo = 0.035 * force * exp(-d / (rayon * 4.0)) * rang;
  return teinte * (exp(-d * d / (rayon * rayon)) * (0.06 + force * 1.1) * scintille + halo);
}

void main() {
  vec2 p = vec2((gl_FragCoord.x - 0.5 * uTaille.x) / uTaille.y, 1.0 - gl_FragCoord.y / uTaille.y);
  float large = 0.5 * uTaille.x / uTaille.y;
  float t = min(1.0, large * 1.25 + 0.05);
  vec3 soleil = normalize(vec3(-0.72, -0.42, 0.5));

  vec2 g = vers(p, large, 0.42, 0.66), s = vers(p, large, 0.22, 1.86), b = vers(p, large, 0.0, 3.05), j = vers(p, large, 0.62, 4.3);
  vec2 k = s / (0.92 * t) * vec2(1.0, RAPPORT_SATURNE);
  vec4 anneaux = texture2D(uSaturne, k + 0.5);
  if (max(abs(k.x), abs(k.y)) > 0.495) anneaux = vec4(0.0);
  vec4 geante = planete(uJupiter, j, 0.40 * t, uTemps * 0.0035, 0.16, soleil, 0.98);
  vec3 c;

  if (uClair < 0.5) {
    // Le ciel : un voile de Voie lactée à peine visible, et des étoiles fines comme sur une photo de nuit.
    vec2 ciel = p + vec2(0.0, uDescente * 0.06);
    float travers = ciel.x * 0.55 + ciel.y * 0.83 - 0.55;
    float bande = exp(-pow(mod(travers + 0.9, 1.8) - 0.9, 2.0) * 9.0);
    float poussiere = nuage(ciel * 2.6 + 4.0), grain = nuage(ciel * 7.0 + 20.0);
    c = vec3(0.0016, 0.0018, 0.0046);
    c += bande * smoothstep(0.30, 0.75, poussiere) * mix(vec3(0.004, 0.007, 0.018), vec3(0.016, 0.009, 0.007), grain) * (0.5 + grain);
    vec3 astres = etoiles(ciel, 46.0, 0.5 + 0.45 * bande, 0.0) + etoiles(ciel + 3.7, 21.0, 0.55, 1.0) + etoiles(ciel + 9.1, 7.0, 0.5, 2.0);
    float libre = uPlace;

    // La nébuleuse de la Carène, sur toute la largeur, fondue en haut et en bas.
    float demi = max(large * 0.5794, 0.46);
    vec2 n = vec2(b.x / (demi * 1.7258), b.y / demi) * 0.5;
    n.x += sin(uTemps * 0.03) * 0.01;
    float voile = smoothstep(0.5, 0.18, abs(n.y)) * uPlace;
    if (voile > 0.0) c = mix(c, plafonner(lineaire(texture2D(uNebuleuse, n + 0.5).rgb) * 0.34, 0.10), voile);
    libre *= 1.0 - voile;

    // La galaxie du Tourbillon.
    vec2 m = tourner(g, uTemps * 0.004 + 0.35) / (1.02 * t);
    float bord = smoothstep(0.5, 0.22, length(m));
    if (bord > 0.0) c += max(lineaire(texture2D(uGalaxie, m + 0.5).rgb) - 0.004, 0.0) * bord * bord * 0.30 * uPlace;

    c = mix(c, lineaire(anneaux.rgb) * vec3(0.23, 0.20, 0.17), anneaux.a * uPlace);
    float halo = smoothstep(0.40 * t * 1.09, 0.40 * t, length(j)) * smoothstep(-0.1, 0.9, dot(normalize(vec3(j, 0.001)), soleil));
    c += vec3(0.030, 0.021, 0.013) * halo * uPlace * (1.0 - geante.a);
    c = mix(c, geante.rgb * 0.20, geante.a * uPlace);

    // Les textes passent partout : les grandes zones claires sont tenues, seules les étoiles gardent leur éclat.
    c = plafonner(c, 0.095);
    c += astres * (1.0 - uPlace + libre) * (1.0 - anneaux.a * uPlace) * (1.0 - geante.a * uPlace);
  } else {
    // En plein jour, les astres se devinent dans le bleu, comme la lune l'après-midi.
    vec3 bleu = mix(vec3(0.50, 0.72, 0.97), vec3(0.86, 0.93, 1.0), smoothstep(0.0, 1.0, p.y));
    c = bleu;
    vec4 lune = planete(uLune, g, 0.27 * t, 0.52, 0.2, soleil, 1.0);
    c = mix(c, bleu * 0.86 + lune.rgb * 0.55, lune.a * uPlace);
    c = mix(c, bleu * 0.70 + lineaire(anneaux.rgb) * 0.42, anneaux.a * 0.9 * uPlace);
    c = mix(c, bleu * 0.72 + geante.rgb * 0.5, geante.a * uPlace);
    float brume = nuage(vec2(p.x * 1.3, p.y * 2.6 + uDescente * 0.5) * 1.6 + vec2(uTemps * 0.01, 3.0));
    c = mix(c, vec3(1.0), 0.85 * smoothstep(0.42, 0.78, brume));
    float l = clarte(c);
    c = mix(c, vec3(1.0), clamp((0.74 - l) / max(1.0 - l, 0.001), 0.0, 1.0));
  }
  gl_FragColor = sortir(c);
}
`;
