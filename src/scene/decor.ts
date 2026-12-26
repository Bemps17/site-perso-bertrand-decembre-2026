export type Teinte = readonly [number, number, number];

export const NEUTRE: Teinte = [1, 1, 1];

/** Ce que le premier écran dit au décor. Longueurs en px, depuis le haut de l'écran. */
export type Decor = {
  /** Couleur du métier montré, pour le bas de l'écran. */
  teinte: Teinte;
  /** Hauteur du centre de l'astre et son rayon : il tient entre le titre et ce qui suit. */
  y: number | undefined;
  rayon: number;
  /** Haut de ce qui suit le titre sur téléphone : l'œil du caméléon se pose au-dessus. */
  vitrine: number | undefined;
  /** Le cadre des textes : gauche, haut, droite, bas. */
  texte: readonly [number, number, number, number];
};

export const decor: Decor = { teinte: NEUTRE, y: undefined, rayon: 60, vitrine: undefined, texte: [0, 0, 0, 0] };
