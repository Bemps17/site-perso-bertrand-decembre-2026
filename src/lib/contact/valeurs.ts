export const CRENEAUX = ["matin", "midi", "soir"] as const;
export type Creneau = (typeof CRENEAUX)[number];

export const TYPES_PROJET = ["site", "refonte", "appli", "identite", "contenu", "formation", "autre"] as const;
export type TypeProjet = (typeof TYPES_PROJET)[number];

export const ECHEANCES = ["vite", "trimestre", "libre"] as const;
export type Echeance = (typeof ECHEANCES)[number];

export const TAILLES = ["une-page", "plusieurs", "a-voir"] as const;
export type Taille = (typeof TAILLES)[number];

export const FONCTIONS = [
  "rendez-vous", "devis", "google", "blog", "espace-client", "installable", "clients", "chantiers", "heures", "temps-reel",
  "logo", "charte", "enseigne", "imprimes", "photos", "videos", "reseaux", "ia", "automatiser", "publier", "referencement",
] as const;
export type Fonction = (typeof FONCTIONS)[number];

const POUR_UN_SITE: readonly Fonction[] = ["google", "rendez-vous", "devis", "blog", "espace-client", "installable"];
/** Les cases proposées pour chaque projet, dans l'ordre d'affichage. Aucune : l'étape est sautée. */
export const FONCTIONS_PAR_TYPE: Record<TypeProjet, readonly Fonction[]> = {
  site: POUR_UN_SITE,
  refonte: POUR_UN_SITE,
  appli: ["clients", "chantiers", "heures", "temps-reel", "espace-client", "installable"],
  identite: ["logo", "charte", "enseigne", "imprimes"],
  contenu: ["photos", "videos", "reseaux"],
  formation: ["ia", "automatiser", "publier", "referencement"],
  autre: [],
};

export const BUDGETS = ["moins-1000", "1000-3000", "3000-6000", "plus-6000"] as const;
export type Budget = (typeof BUDGETS)[number];

/** Emplacements suivis : liste de docs/SUIVI.md. */
export const EMPLACEMENTS = [
  "hero",
  "entete",
  "menu",
  "offre",
  "realisation",
  "faq",
  "tarifs",
  "fin_page",
  "devis",
  "a_propos",
] as const;
export type Emplacement = (typeof EMPLACEMENTS)[number];
