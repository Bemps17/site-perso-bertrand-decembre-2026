/** Textes communs à tout le site. Les pages les lisent ici, jamais en dur. */
export const site = {
  nom: "Bertrand Fouquet",
  titre: "Création de sites internet à La Rochelle, Bertrand Fouquet",
  description: "Création de sites internet et d’applis sur mesure à La Rochelle, par un seul interlocuteur. Laissez votre numéro, je vous rappelle sous 24 heures.",
  lieu: { nom: "La\u00a0Rochelle", carte: "https://www.google.com/maps/search/?api=1&query=La+Rochelle", titre: "Voir La Rochelle sur Google Maps (nouvel onglet)" },
  /** Jamais promis à tous : Bertrand se déplace selon le projet. La phrase suit le nom de la ville, qui ouvre la carte. */
  deplacement: { avant: "Je suis de ", apres: ". Selon le projet, je peux venir vous voir." },
} as const;

export const navigation = {
  nom: "Pages du site",
  evitement: "Aller au contenu",
  accueil: "Bertrand Fouquet, accueil",
  menu: "Menu",
  ouvrir: "Ouvrir le menu",
  fermer: "Fermer le menu",
  modeClair: "Mode clair",
  modeCameleon: "Mode caméléon",
  effetsLegers: "Effets allégés",
  reglages: "Réglages",
  /** Dans les trois points, pas dans la barre : celle-ci mène aux pages qui vendent. */
  blog: { href: "/blog", texte: "Blog", icone: "blog" },
  retour: { href: "/", texte: "Accueil", icone: "accueil" },
  /** « Mes » lève le doute : le projet du visiteur, lui, passe par le devis. */
  liens: [
    { href: "/realisations", texte: "Mes réalisations", icone: "realisations" },
    { href: "/a-propos", texte: "Qui je suis", icone: "personne" },
    { href: "/#questions", texte: "Mes tarifs", icone: "tarifs" },
    { href: "/devis", texte: "Demander un devis", icone: "devis" },
  ],
} as const;

export const pied = {
  nom: "Pied de page",
  lieu: "Création de sites à",
  nourrir: "Donner le logo à manger au caméléon",
  remonter: "Remonter",
  /** Pour Bertrand : un cadenas discret. La page demande toujours son mot de passe et son code. */
  administration: { href: "/admin", texte: "Administration, accès réservé (nouvel onglet)" },
  liens: [
    { href: "/sites-web", texte: "Sites web" },
    { href: "/outils-sur-mesure", texte: "Applis sur mesure" },
    { href: "/identite-visuelle", texte: "Identité visuelle" },
    { href: "/aide-ia", texte: "Aide à l’IA" },
    { href: "/realisations", texte: "Mes réalisations" },
    { href: "/a-propos", texte: "Qui je suis" },
    { href: "/espace", texte: "Espace client" },
    { href: "/mentions-legales", texte: "Mentions légales" },
    { href: "/confidentialite", texte: "Confidentialité" },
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
