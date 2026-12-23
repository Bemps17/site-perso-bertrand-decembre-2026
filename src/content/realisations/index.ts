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

export type Format = "Site web" | "Appli à installer" | "Appli Android";

export type Realisation = {
  slug: string;
  /** La phrase de l'accueil, neuf mots au plus. */
  resume: string;
  nom: string;
  type: "site" | "outil";
  /** Ce que le visiteur peut commander : « appli à installer » veut dire PWA, sans passer par un magasin. */
  formats: readonly Format[];
  /** Projet client, personnel ou modèle : toujours dit clairement au visiteur. */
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

/** « Projet personnel. Appli à installer et appli Android. » */
export function presentation({ cadre, formats }: Pick<Realisation, "cadre" | "formats">): string {
  return `${cadre}. ${formats.join(" et ").replace(" et Appli", " et appli")}.`;
}

export const pageRealisations = {
  titre: "Déjà construits",
  texte: "Sept projets, conçus et développés par moi. La plupart s’essaient en un clic.",
  description: "Sites et applis conçus par Bertrand Fouquet à La Rochelle : pointeuse, budget, agenda, tournoi de billard.",
  detail: "Voir le projet",
  pourQui: "Pour qui",
  probleme: "Le besoin",
  reponse: "Ce que ça fait",
  suivante: "Réalisation suivante",
  toutes: "Toutes les réalisations",
} as const;

export const realisations: readonly Realisation[] = [
  {
    slug: "zenith",
    resume: "Tâches, agenda et concentration au même endroit.",
    nom: "Zenith",
    type: "outil",
    formats: ["Appli à installer", "Appli Android"],
    cadre: "Projet personnel",
    pourQui: "Toute personne qui jongle entre ses tâches, son agenda et ses notes.",
    probleme: "Savoir quoi faire maintenant, et réussir à s’y tenir.",
    reponse: "Les tâches, l’agenda et un minuteur de concentration au même endroit, avec des rappels sur le téléphone.",
    lien: "https://pomodotaskv1.vercel.app",
    captures: [
      ordinateur("zenith-ordinateur", "Agenda de la semaine sur ordinateur, avec des tâches d’exemple"),
      telephone("zenith-telephone", "Écran du jour sur téléphone : la tâche à faire maintenant, puis les priorités"),
    ],
  },
  {
    slug: "modele-paysagiste",
    resume: "Un site d’artisan, avec demande de devis.",
    nom: "Site d’un paysagiste",
    type: "site",
    formats: ["Site web"],
    cadre: "Modèle de démonstration, avec des textes d’exemple",
    pourQui: "Un artisan qui veut montrer son travail et recevoir des demandes.",
    probleme: "Être trouvé, rassurer, et donner envie de demander un devis.",
    reponse: "Un site qui présente les services et les jardins, avec une demande de devis et un espace pour gérer le contenu.",
    captures: [
      ordinateur("paysagiste-ordinateur", "Accueil du modèle de site de paysagiste sur ordinateur, avec le bouton « Demander un devis »"),
      telephone("paysagiste-telephone", "Le même accueil sur téléphone"),
    ],
  },
  {
    slug: "pointeuse",
    resume: "Pointer ses heures d’un seul bouton.",
    nom: "Pointeuse",
    type: "outil",
    formats: ["Appli à installer"],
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
    resume: "Savoir ce qu’il reste ce mois-ci.",
    nom: "Budget",
    type: "outil",
    formats: ["Appli à installer"],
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
  {
    slug: "pool-master-one",
    resume: "Score, chrono et tournoi de billard, même sans réseau.",
    nom: "Pool Master One",
    type: "outil",
    formats: ["Appli à installer"],
    cadre: "Projet personnel",
    pourQui: "Les joueurs de billard et ceux qui organisent des tournois.",
    probleme: "Compter les points, chronométrer les coups et suivre un tableau, sans changer d’outil.",
    reponse: "Un scoreur, un chrono et un tournoi dans la même appli. Elle marche même sans réseau.",
    lien: "https://pool-master-one.vercel.app",
    captures: [
      ordinateur("pool-master-one-ordinateur", "Tournoi à huit joueurs fictifs sur ordinateur : matchs, tableau et classement"),
      telephone("pool-master-one-telephone", "Scoreur sur téléphone, un grand score par joueur"),
    ],
  },
  {
    slug: "pool-story",
    resume: "Rejouer un coup de billard et le comprendre.",
    nom: "Pool Story",
    type: "outil",
    formats: ["Appli à installer", "Appli Android"],
    cadre: "Projet personnel",
    pourQui: "Les joueurs de billard qui veulent comprendre leurs coups.",
    probleme: "Revoir une position ou préparer un exercice sans être devant la table.",
    reponse: "Une table à reconstruire du bout du doigt, avec un simulateur qui calcule les trajectoires et des leçons illustrées.",
    lien: "https://poolstory.vercel.app",
    captures: [
      ordinateur("pool-story-ordinateur", "Simulateur sur ordinateur : la casse et les trajectoires prévues en pointillés"),
      telephone("pool-story-telephone", "Le même simulateur sur téléphone, avec la force et l’effet à régler"),
    ],
  },
  {
    slug: "coupe-du-monde",
    resume: "48 équipes, tous les matchs.",
    nom: "Coupe du Monde 2026",
    type: "outil",
    formats: ["Appli à installer"],
    cadre: "Projet personnel",
    pourQui: "Les amateurs de foot.",
    probleme: "Suivre 48 équipes et tous les matchs sans s’y perdre.",
    reponse: "Le calendrier, les groupes, le tableau final et les pronostics dans une seule appli.",
    captures: [
      telephone("coupe-du-monde-tableau", "Tableau de la phase finale sur téléphone"),
      telephone("coupe-du-monde-palmares", "Palmarès de la Coupe du Monde par nation"),
    ],
  },
];
