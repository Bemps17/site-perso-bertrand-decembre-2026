export const CRENEAUX = ["matin", "midi", "soir"] as const;
export type Creneau = (typeof CRENEAUX)[number];

export const TYPES_PROJET = ["site", "refonte", "appli", "autre"] as const;
export type TypeProjet = (typeof TYPES_PROJET)[number];

export const ECHEANCES = ["vite", "trimestre", "libre"] as const;
export type Echeance = (typeof ECHEANCES)[number];

/** Emplacements suivis : liste de docs/SUIVI.md. */
export const EMPLACEMENTS = [
  "hero",
  "barre_mobile",
  "menu",
  "offre",
  "realisation",
  "faq",
  "tarifs",
  "fin_page",
  "devis",
] as const;
export type Emplacement = (typeof EMPLACEMENTS)[number];
