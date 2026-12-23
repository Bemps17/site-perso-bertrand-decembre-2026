/** Textes communs à tout le site. Les pages les lisent ici, jamais en dur. */
export const site = {
  nom: "Bertrand Fouquet",
  titre: "Bertrand Fouquet, designer et développeur web à La Rochelle",
  description: "Sites web et outils sur mesure, à La Rochelle.",
} as const;

export const pageProvisoire = {
  titre: "Bertrand Fouquet",
  texte: "Designer et développeur web à La Rochelle.",
  etat: "Le nouveau site est en construction.",
} as const;

export const pageIntrouvable = {
  titre: "Page introuvable",
  texte: "Cette adresse ne mène nulle part.",
  lien: "Revenir à l’accueil",
} as const;
