/** Textes communs à tout le site. Les pages les lisent ici, jamais en dur. */
export const site = {
  nom: "Bertrand Fouquet",
  titre: "Bertrand Fouquet, UI/UX designer et développeur web à La Rochelle",
  description: "Sites web et outils sur mesure, à La Rochelle.",
} as const;

export const navigation = {
  nom: "Pages du site",
  accueil: "Bertrand Fouquet, accueil",
  menu: "Menu",
  ouvrir: "Ouvrir le menu",
  fermer: "Fermer le menu",
  retour: { href: "/", texte: "Accueil", icone: "accueil" },
  /** « Mes » lève le doute : le projet du visiteur, lui, passe par le devis. */
  liens: [
    { href: "/realisations", texte: "Mes réalisations", icone: "realisations" },
    { href: "/#questions", texte: "Mes tarifs", icone: "tarifs" },
    { href: "/devis", texte: "Demander un devis", icone: "devis" },
  ],
} as const;

export const pageIntrouvable = {
  titre: "Page introuvable",
  texte: "Cette adresse ne mène nulle part.",
  lien: "Revenir à l’accueil",
} as const;
