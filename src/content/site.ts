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
  /** En-tête, sur ordinateur. */
  liens: [
    { href: "/sites-web", texte: "Sites", icone: "site" },
    { href: "/outils-sur-mesure", texte: "Applis", icone: "appli" },
    { href: "/realisations", texte: "Réalisations", icone: "realisations" },
    { href: "/devis", texte: "Devis", icone: "devis" },
  ],
  /** Barre d'onglets, sur téléphone. Mots courts : cinq onglets tiennent sur 320 px. */
  onglets: [
    { href: "/", onglet: "Accueil", icone: "accueil" },
    { href: "/realisations", onglet: "Projets", icone: "realisations" },
    { href: "/devis", onglet: "Devis", icone: "devis" },
  ],
  ouvrirPlus: "Plus",
  plus: [
    { href: "/sites-web", texte: "Sites web", icone: "site" },
    { href: "/outils-sur-mesure", texte: "Applis sur mesure", icone: "appli" },
  ],
} as const;

export const pageIntrouvable = {
  titre: "Page introuvable",
  texte: "Cette adresse ne mène nulle part.",
  lien: "Revenir à l’accueil",
} as const;

export const bandeauApercu = {
  texte: "Aperçu : vos visiteurs ne voient pas encore cette version.",
  quitter: "Quitter",
} as const;
