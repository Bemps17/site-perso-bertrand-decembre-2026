/** Textes communs à tout le site. Les pages les lisent ici, jamais en dur. */
export const site = {
  nom: "Bertrand Fouquet",
  titre: "Bertrand Fouquet, designer et développeur web à La Rochelle",
  description: "Sites web et outils sur mesure, à La Rochelle.",
} as const;

export const navigation = {
  nom: "Pages du site",
  accueil: "Bertrand Fouquet, accueil",
  contact: "Contact rapide",
  liens: [
    { href: "/sites-web", texte: "Sites" },
    { href: "/outils-sur-mesure", texte: "Applis" },
    { href: "/realisations", texte: "Réalisations" },
    { href: "/devis", texte: "Devis" },
  ],
} as const;

export const pageIntrouvable = {
  titre: "Page introuvable",
  texte: "Cette adresse ne mène nulle part.",
  lien: "Revenir à l’accueil",
} as const;
