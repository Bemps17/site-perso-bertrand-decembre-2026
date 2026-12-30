export type Teinte = readonly [number, number, number];

export const NEUTRE: Teinte = [1, 1, 1];

/** Ce que le premier écran dit au décor. Longueurs en px, depuis le haut de l'écran. */
export type Decor = {
  /** Couleur du métier montré, pour le bas de l'écran. */
  teinte: Teinte;
  /** Centre de l'astre depuis le bord gauche. Absent sur téléphone, où il a sa place habituelle. */
  x: number | undefined;
  /** Hauteur du centre de l'astre et son rayon : il tient entre les textes et le petit site. */
  y: number | undefined;
  rayon: number;
  /** Haut du petit site sur téléphone : l'œil du caméléon se pose au-dessus. */
  vitrine: number | undefined;
  /** Le cadre des textes : gauche, haut, droite, bas. */
  texte: readonly [number, number, number, number];
};

export const decor: Decor = { teinte: NEUTRE, x: undefined, y: undefined, rayon: 60, vitrine: undefined, texte: [0, 0, 0, 0] };
