export type Teinte = readonly [number, number, number];

export const NEUTRE: Teinte = [1, 1, 1];

/** Ce que le premier écran dit au décor : la couleur de la lumière, et la hauteur (en px) où l'astre se lève sans passer sous un texte. */
export const decor: { teinte: Teinte; y: number | undefined } = { teinte: NEUTRE, y: undefined };
