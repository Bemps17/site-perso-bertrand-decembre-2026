export const CRENEAUX = ["matin", "midi", "soir"] as const;
export type Creneau = (typeof CRENEAUX)[number];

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
] as const;
export type Emplacement = (typeof EMPLACEMENTS)[number];
