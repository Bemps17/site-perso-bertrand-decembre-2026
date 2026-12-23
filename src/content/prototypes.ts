/** Textes d'essai, retirés avec les prototypes. Les vrais arrivent au lot 2.4. */
export const prototypes = {
  titrePage: "Deux ambiances à comparer",
  intro: "Ouvrez chaque version, bougez le doigt ou la souris, puis faites défiler.",
  accroche: "Des sites et des outils sur mesure.",
  sousTitre: "Designer et développeur web à La\u00a0Rochelle.",
  bouton: "Voir la suite",
  essai: "Prototype",
  explication: "Le texte et le bouton servent d’exemple. Regardez l’ambiance, la lumière et la fluidité.",
  forcer: "Essayer un autre niveau d’affichage",
  autre: "Voir l’autre version",
  liste: [
    { slug: "lever-de-soleil", scene: "aube", nom: "Lever de soleil", texte: "Le soleil passe l’horizon et suit votre geste." },
    { slug: "atelier-en-orbite", scene: "atelier", nom: "Atelier en orbite", texte: "Un site s’assemble pièce par pièce, dans l’espace." },
  ],
  /** Mots écrits sur le site miniature de « Atelier en orbite ». */
  maquette: {
    enseigne: "Votre enseigne",
    accroche: "Votre site, ici.",
    bouton: "Appeler",
    carte1: "Vos services",
    carte2: "Vos photos",
    carte3: "Vos horaires",
  },
  niveaux: [
    { valeur: "complet", nom: "Complet" },
    { valeur: "allege", nom: "Allégé" },
    { valeur: "fixe", nom: "Image fixe" },
  ],
} as const;
