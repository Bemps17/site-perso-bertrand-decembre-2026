/**
 * Réalisations montrées sur le site, dans l'ordre d'affichage.
 * Rien d'inventé : ce qui manque est marqué `[À FOURNIR : …]`, et une fiche
 * marquée ne part pas en production.
 */
export type Capture = {
  fichier: `/media/realisations/${string}.webp`;
  alt: string;
  largeur: number;
  hauteur: number;
};

export type Realisation = {
  slug: string;
  nom: string;
  type: "site" | "outil";
  /** Projet client ou projet personnel : toujours dit clairement au visiteur. */
  cadre: string;
  pourQui: string;
  probleme: string;
  reponse: string;
  /** Absent quand le projet n'a pas d'adresse publique à montrer. */
  lien?: string;
  captures: readonly [Capture, Capture];
};

const ordinateur = (nom: string, alt: string): Capture => ({
  fichier: `/media/realisations/${nom}.webp`,
  alt,
  largeur: 1440,
  hauteur: 900,
});

const telephone = (nom: string, alt: string): Capture => ({
  fichier: `/media/realisations/${nom}.webp`,
  alt,
  largeur: 780,
  hauteur: 1688,
});

export const realisations: readonly Realisation[] = [
  {
    slug: "paysagiste-ile-de-re",
    nom: "Site d’un paysagiste",
    type: "site",
    cadre: "[À FOURNIR : projet client ou proposition, et accord de David Vion pour être cité]",
    pourQui: "David Vion, paysagiste sur l’Île de Ré.",
    probleme: "[À FOURNIR : ce qui lui manquait avant ce site]",
    reponse: "Un site qui présente ses services et ses jardins, avec une demande de devis et un espace pour gérer le contenu.",
    lien: "https://david-vion-paysagiste-site.vercel.app",
    captures: [
      ordinateur("paysagiste-ordinateur", "Accueil du site du paysagiste sur ordinateur, avec le bouton « Demander un devis »"),
      telephone("paysagiste-telephone", "Le même accueil sur téléphone"),
    ],
  },
  {
    slug: "geiq-mcm17",
    nom: "GEIQ MCM17",
    type: "site",
    cadre: "[À FOURNIR : cadre du projet, mise en ligne ou non, et accord du GEIQ pour être cité]",
    pourQui: "Un groupement d’employeurs de Charente-Maritime, spécialisé dans l’emploi des personnes en situation de handicap.",
    probleme: "Parler à la fois aux candidats et aux entreprises, et publier les offres d’emploi.",
    reponse: "Un site avec les offres, les candidatures et les actualités, gérées depuis un espace d’administration.",
    captures: [
      ordinateur("geiq-ordinateur", "Accueil du site du GEIQ MCM17 sur ordinateur"),
      telephone("geiq-telephone", "Le même accueil sur téléphone, avec un menu en bas de l’écran"),
    ],
  },
  {
    slug: "pointeuse",
    nom: "Pointeuse",
    type: "outil",
    cadre: "Projet personnel",
    pourQui: "Toute personne qui veut suivre ses heures de travail.",
    probleme: "Vérifier ses heures et son compteur de récupération sans tableau à remplir.",
    reponse: "Un seul bouton pour pointer depuis son téléphone. Les totaux et la récupération se calculent tout seuls.",
    captures: [
      telephone("pointeuse-telephone", "Écran de pointage, avec le total du jour et le compteur de récupération"),
      telephone("pointeuse-historique", "Historique des heures, jour par jour"),
    ],
  },
  {
    slug: "budget",
    nom: "Budget",
    type: "outil",
    cadre: "Projet personnel",
    pourQui: "Toute personne qui veut savoir ce qu’il lui reste ce mois-ci.",
    probleme: "Comparer le budget prévu et les dépenses réelles, sur plusieurs comptes.",
    reponse: "Le montant disponible s’affiche en grand, puis le détail par catégorie. Les données restent d’abord sur l’appareil.",
    lien: "https://budgetmono.netlify.app/",
    captures: [
      ordinateur("budget-ordinateur", "Vue du mois sur ordinateur, avec des montants fictifs"),
      telephone("budget-telephone", "Vue du mois sur téléphone, avec des montants fictifs"),
    ],
  },
];
