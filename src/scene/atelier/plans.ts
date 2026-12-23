import type { prototypes } from "@/content/prototypes";

export type Texte = keyof (typeof prototypes)["maquette"];

/** Une pièce du site : position et taille du centre, `z` = distance devant la page. */
export type Piece = {
  x: number;
  y: number;
  l: number;
  h: number;
  z: number;
  genre: "page" | "verre" | "image" | "action" | "texte";
  rayon?: number;
  texte?: Texte;
  /** Hauteur des lettres. */
  corps?: number;
  /** Direction d'arrivée. */
  de: [number, number, number];
};

export const ordinateur: Piece[] = [
  { genre: "page", x: 0, y: 0, l: 4.2, h: 2.7, z: 0, rayon: 0.12, de: [0, -1, -6] },
  { genre: "image", x: 0, y: 0.24, l: 3.92, h: 1.5, z: 0.14, rayon: 0.08, de: [5, 1, 2] },
  { genre: "texte", x: -1.4, y: 1.17, l: 1.1, h: 0.16, z: 0.1, texte: "enseigne", corps: 0.13, de: [-3, 2, 3] },
  { genre: "texte", x: -0.72, y: 0.42, l: 2.2, h: 0.4, z: 0.3, texte: "accroche", corps: 0.3, de: [-4, 1, 5] },
  { genre: "action", x: -1.32, y: -0.08, l: 1.0, h: 0.28, z: 0.36, rayon: 0.14, texte: "bouton", corps: 0.12, de: [-1, -3, 6] },
  { genre: "verre", x: -1.35, y: -0.92, l: 1.22, h: 0.62, z: 0.22, rayon: 0.08, texte: "carte1", corps: 0.12, de: [-4, -3, 2] },
  { genre: "verre", x: 0, y: -0.92, l: 1.22, h: 0.62, z: 0.22, rayon: 0.08, texte: "carte2", corps: 0.12, de: [0, -5, 3] },
  { genre: "verre", x: 1.35, y: -0.92, l: 1.22, h: 0.62, z: 0.22, rayon: 0.08, texte: "carte3", corps: 0.12, de: [4, -3, 1] },
];

export const telephone: Piece[] = [
  { genre: "page", x: 0, y: 0, l: 1.5, h: 2.9, z: 0, rayon: 0.16, de: [0, -1, -6] },
  { genre: "image", x: 0, y: 0.45, l: 1.32, h: 1.36, z: 0.12, rayon: 0.09, de: [3, 1, 2] },
  { genre: "texte", x: -0.22, y: 1.27, l: 0.88, h: 0.13, z: 0.08, texte: "enseigne", corps: 0.105, de: [-2, 2, 2] },
  { genre: "texte", x: -0.02, y: 0.62, l: 1.16, h: 0.21, z: 0.28, texte: "accroche", corps: 0.165, de: [-3, 1, 4] },
  { genre: "action", x: -0.17, y: 0.28, l: 0.82, h: 0.25, z: 0.34, rayon: 0.125, texte: "bouton", corps: 0.105, de: [1, -2, 5] },
  { genre: "verre", x: 0, y: -0.52, l: 1.32, h: 0.4, z: 0.2, rayon: 0.08, texte: "carte1", corps: 0.105, de: [-3, -1, 2] },
  { genre: "verre", x: 0, y: -0.99, l: 1.32, h: 0.4, z: 0.2, rayon: 0.08, texte: "carte2", corps: 0.105, de: [3, -2, 2] },
];
