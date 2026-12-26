import type { NomIcone } from "@/components/ui/icone";

/**
 * Réalisations montrées sur le site, dans l'ordre d'affichage.
 * Rien d'inventé : ce qui manque est marqué `[À FOURNIR : …]`, et une fiche
 * marquée ne part pas en production.
 */
export type Capture = {
  /** Dans `public/`, ou à l'adresse du stockage quand la capture vient de l'administration. */
  fichier: string;
  alt: string;
  largeur: number;
  hauteur: number;
};

/** Courte démonstration filmée dans l'appli, sans son. */
export type Video = { fichier: `/media/realisations/${string}.mp4`; affiche: Capture["fichier"]; alt: string };

export type Format = "Site web" | "Appli à installer" | "Appli Android" | "Identité visuelle";

export type Realisation = {
  slug: string;
  /** La phrase de l'accueil, neuf mots au plus. */
  resume: string;
  nom: string;
  type: "site" | "outil" | "identite";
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
  /** Autres écrans, montrés seulement sur la fiche. */
  galerie: readonly Capture[];
  video?: Video;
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

const video = (nom: string, alt: string): Video => ({
  fichier: `/media/realisations/${nom}.mp4`,
  affiche: `/media/realisations/${nom}-video.webp`,
  alt,
});

const image = (nom: string, alt: string, largeur: number, hauteur: number): Capture => ({ fichier: `/media/realisations/${nom}.webp`, alt, largeur, hauteur });

/** L'étiquette posée sur chaque projet : le visiteur sait tout de suite ce qu'il regarde. */
export function etiquette(cadre: string): string {
  if (/client/i.test(cadre)) return "Pour un client";
  if (/^réalisé pour/i.test(cadre)) return "Projet réel";
  if (/mod[èe]le|démonstration/i.test(cadre)) return "Démonstration";
  return "Projet personnel";
}

/** « Appli à installer et appli Android. » Le cadre s'ajoute quand il en dit plus que l'étiquette. */
export function presentation({ cadre, formats }: Pick<Realisation, "cadre" | "formats">): string {
  const format = `${formats.join(" et ").replace(" et Appli", " et appli")}.`;
  return cadre === etiquette(cadre) ? format : `${cadre}. ${format}`;
}

/** Des projets pour apprendre ou pour le plaisir : montrés en petit, après ce qui se vend. */
const EXPERIMENTATIONS = ["pool-story", "pool-master-one", "h8-timer", "coupe-du-monde", "divvy", "jobtrack", "cv-target", "guide-interactif"];

/** Leur code ou leurs captures vivent dans le dépôt (`public/exemples`) : ces fiches viennent toujours d'ici, jamais de l'administration. */
export const DU_DEPOT: readonly string[] = ["modele-paysagiste", "modele-restaurant", "modele-plombier", "modele-bateaux", "tableau-ventes", "affiche-ciel-ouvert", "guide-interactif", "charte-graphique"];

export const GROUPES = [
  { cle: "sites", titre: "Sites internet", icone: "site" },
  { cle: "outils", titre: "Applis et outils", icone: "appli" },
  { cle: "identite", titre: "Identité visuelle", icone: "identite" },
  { cle: "essais", titre: "Expérimentations", icone: "autre" },
] as const satisfies readonly { cle: string; titre: string; icone: NomIcone }[];

/** Range les projets par groupe, dans l'ordre de l'administration. Un groupe vide ne s'affiche pas. */
export function grouper(liste: readonly Realisation[]) {
  const groupe = ({ slug, type }: Realisation) => (EXPERIMENTATIONS.includes(slug) ? "essais" : type === "site" ? "sites" : type === "identite" ? "identite" : "outils");
  return GROUPES.map((g) => ({ ...g, projets: liste.filter((r) => groupe(r) === g.cle) })).filter((g) => g.projets.length > 0);
}

export const pageRealisations = {
  titre: "Mes réalisations",
  texte: "Chaque projet répond à un besoin précis. Voici ce que j’ai réalisé, et quelques expérimentations.",
  description: "Sites, applis et identité visuelle conçus par Bertrand Fouquet à La Rochelle : pointeuse, budget, agenda, enseigne.",
  detail: "Voir le projet",
  pourQui: "Pour qui",
  probleme: "Le besoin",
  reponse: "Ce que ça fait",
  /** Pour une identité visuelle, qui ne « fait » rien à l'écran. */
  reponseIdentite: "Ce que j’ai créé",
  suivante: "Réalisation suivante",
  toutes: "Toutes les réalisations",
  groupes: "Types de projets",
  galerie: "D’autres écrans",
  galerieIdentite: "Le même logo, partout",
  lire: "Lire la vidéo",
  pause: "Mettre la vidéo en pause",
  agrandir: "Agrandir",
  visionneuse: "Captures en grand",
  grossir: "Grossir",
  fermer: "Fermer",
  precedente: "Image précédente",
  prochaine: "Image suivante",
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
    galerie: [
      telephone("zenith-taches", "Liste des tâches, avec leur priorité et leur heure"),
      telephone("zenith-focus", "Minuteur de concentration de 25 minutes, avec des ambiances sonores"),
      telephone("zenith-agenda", "Semaine en cours sur téléphone, jour par jour"),
    ],
    video: video("zenith", "Zenith en action : la journée, la semaine, les tâches, puis le minuteur qui démarre"),
  },
  {
    slug: "modele-paysagiste",
    resume: "Un site d’artisan, avec demande de devis.",
    nom: "Site d’un paysagiste",
    lien: "/exemples/paysagiste/index.html",
    type: "site",
    formats: ["Site web"],
    cadre: "Modèle de démonstration, avec des textes d’exemple",
    pourQui: "Un artisan qui veut montrer son travail et recevoir des demandes.",
    probleme: "Être trouvé, rassurer, et donner envie de demander un devis.",
    reponse: "Une seule page, très légère : une grande photo de fond, un curseur avant-après à faire glisser, les saisons et une demande d’étude.",
    captures: [
      ordinateur("rive-racines-accueil-ordinateur", "Accueil du site d’exemple sur ordinateur : fleurs roses face à l’océan, au soleil couchant"),
      telephone("rive-racines-accueil-telephone", "Le même accueil sur téléphone"),
    ],
    galerie: [
      ordinateur("rive-racines-avant-apres", "Le curseur avant-après : du sable d’un côté, un jardin à la française de l’autre"),
      telephone("rive-racines-saisons", "Les quatre saisons du jardin, sur une photo de fond"),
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
    galerie: [telephone("pointeuse-statistiques", "Total de la semaine, compteur de récupération et calendrier des quatre dernières semaines")],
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
    galerie: [
      telephone("budget-operations", "Opérations du mois, rangées par catégorie"),
      telephone("budget-plan", "Plan du mois : revenus, charges et fin de mois prévue"),
      telephone("budget-patrimoine", "Vue du patrimoine, avec un montant fictif"),
    ],
    video: video("budget", "Budget en action : le montant restant flotte sur l’eau, puis les opérations et le plan du mois"),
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
    galerie: [
      telephone("pool-master-one-accueil", "Accueil : scoreur, chrono ou tournoi"),
      telephone("pool-master-one-chrono", "Chrono de tir, lisible de loin"),
      telephone("pool-master-one-tournoi", "Matchs d’un tournoi à huit joueurs fictifs"),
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
    galerie: [
      telephone("pool-story-tutoriels", "Liste des leçons illustrées"),
      telephone("pool-story-table", "Table libre, où placer les billes du doigt"),
    ],
    video: video("pool-story", "Pool Story en action : la casse est jouée et chaque bille suit sa trajectoire"),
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
    galerie: [telephone("coupe-du-monde-groupes", "Classements des groupes")],
  },
  {
    slug: "hangar-8",
    resume: "Un logo, de l’enseigne à la carte de visite.",
    nom: "Hangar 8",
    type: "identite",
    formats: ["Identité visuelle"],
    cadre: "Réalisé pour un bar-billard de Puilboreau, en 2016",
    pourQui: "Un bar-billard qui ouvrait ses portes près de La Rochelle.",
    probleme: "Prendre la place d’un ancien bar, dont le décor couvrait encore toute la façade.",
    reponse: "Le logo et sa version courte, les couleurs, l’enseigne, la vitrine, la carte de visite, l’affiche et les broderies.",
    captures: [
      image("hangar-8-enseigne", "L’enseigne Hangar 8 posée sur la façade, avec la version courte H8 sur le côté", 1440, 900),
      image("hangar-8-billard", "Une table de billard dont les bandes et la face avant portent le logo", 975, 1300),
    ],
    galerie: [
      image("hangar-8-logo", "La version courte du logo, H8, en clair sur gris", 1440, 864),
      image("hangar-8-banniere", "Le logo complet en blanc sur gris, avec la mention Bar, Bières & Billards", 1440, 900),
      image("hangar-8-enseigne-face", "L’enseigne vue de face, au-dessus de l’entrée", 1200, 901),
      image("hangar-8-enseigne-cote", "Le côté de l’enseigne, avec la version courte H8", 1200, 901),
      image("hangar-8-carte", "Recto de la carte de visite : le logo blanc sur fond noir et rose", 1039, 685),
      image("hangar-8-carte-verso", "Verso de la carte de visite, coordonnées floutées", 1039, 685),
      image("hangar-8-affiche", "Affiche de l’inauguration, avec le logo blanc sur fond métal et rose", 919, 1300),
      image("hangar-8-gilet-face", "Gilet noir avec H8 brodé en rose sur la poitrine", 975, 1300),
      image("hangar-8-gilet-dos", "Dos du gilet noir avec le logo complet brodé en rose", 975, 1300),
      image("hangar-8-gilet", "La broderie du gilet vue de près", 1200, 900),
      image("hangar-8-polo", "Polo gris avec H8 brodé sur la poitrine", 975, 1300),
      image("hangar-8-polo-bicolore", "H8 brodé en rose et jaune sur un polo gris", 975, 1300),
      image("hangar-8-polo-rose", "H8 brodé en rose sur un polo noir", 975, 1300),
      image("hangar-8-polo-dos", "Dos du polo noir avec le logo complet brodé en rose", 1200, 900),
      image("hangar-8-polo-manche", "La page Facebook du bar brodée sur un polo", 1200, 900),
      image("hangar-8-polo-goos-pool", "Polo de l’équipe Goos Pool, brodé dans le même style", 1200, 900),
      image("hangar-8-billard-cote", "Le logo complet sur le côté d’une table de billard", 1200, 900),
      image("hangar-8-etui-logo", "Le logo complet brodé sur un étui de queue de billard", 1200, 900),
      image("hangar-8-etui", "H8 brodé en blanc et rose sur un étui noir", 1200, 900),
      image("hangar-8-etui-comptoir", "Un étui au logo du bar, posé contre le comptoir", 975, 1300),
      image("hangar-8-porte-cles", "Porte-clés en métal gravé au logo", 1200, 900),
    ],
  },
  {
    slug: "suivi-de-devis",
    resume: "Comparer les devis de ses travaux d’un coup d’œil.",
    nom: "Suivi de devis",
    type: "outil",
    formats: ["Appli à installer"],
    cadre: "Projet personnel",
    pourQui: "Un particulier qui demande plusieurs devis pour des travaux.",
    probleme: "Comparer des devis présentés chacun à leur façon, et ne pas oublier de relancer.",
    reponse: "Les devis se rangent dans un tableau, avec les prix par poste, le budget à ne pas dépasser et les relances à faire.",
    captures: [
      ordinateur("suivi-devis-ordinateur", "Tableau de comparaison des devis sur ordinateur, avec des entreprises fictives"),
      telephone("suivi-devis-telephone", "Le même tableau sur téléphone"),
    ],
    galerie: [telephone("suivi-devis-fiche", "Fiche d’un devis reçu, comparé au budget prévu")],
  },
  {
    slug: "divvy",
    resume: "Partager les dépenses d’un groupe sans se fâcher.",
    nom: "Divvy",
    type: "outil",
    formats: ["Site web"],
    cadre: "Projet personnel",
    pourQui: "Des amis en vacances, une colocation, une association.",
    probleme: "Savoir qui a payé quoi, et qui doit combien à qui.",
    reponse: "Chacun ajoute ses dépenses. L’appli calcule les équilibres et propose les remboursements à faire.",
    captures: [
      ordinateur("divvy-ordinateur", "Équilibres et remboursements d’un groupe fictif sur ordinateur"),
      telephone("divvy-telephone", "Les mêmes équilibres sur téléphone"),
    ],
    galerie: [
      telephone("divvy-membres", "Membres du groupe et montant payé par chacun"),
      telephone("divvy-statistiques", "Dépenses par catégorie et par personne"),
    ],
  },
  {
    slug: "h8-timer",
    resume: "Le chrono de tir, lisible du bout de la salle.",
    nom: "H8 Timer",
    type: "outil",
    formats: ["Appli à installer"],
    cadre: "Projet personnel",
    pourQui: "Les joueurs et les arbitres de billard.",
    probleme: "Voir le temps de jeu restant sans quitter la table des yeux.",
    reponse: "Un compte à rebours en très grand, avec les réglages des formats de jeu, les prolongations et des alertes sonores.",
    lien: "https://pooltimer.vercel.app",
    captures: [
      ordinateur("h8-timer-ordinateur", "Compte à rebours en grand sur ordinateur"),
      telephone("h8-timer-telephone", "Le même chrono sur téléphone, avant de démarrer"),
    ],
    galerie: [telephone("h8-timer-reglages", "Réglages : joueurs, format de jeu, temps de base et prolongation")],
  },
  {
    slug: "jobtrack",
    resume: "Suivre ses candidatures et relancer au bon moment.",
    nom: "JobTrack",
    type: "outil",
    formats: ["Appli à installer"],
    cadre: "Projet personnel",
    pourQui: "Toute personne qui cherche un emploi.",
    probleme: "Se souvenir de chaque offre, de chaque envoi et de chaque relance.",
    reponse: "L’accueil dit quoi faire aujourd’hui : les candidatures à envoyer, les entretiens à venir et les relances en retard.",
    captures: [
      ordinateur("jobtrack-ordinateur", "Liste des candidatures sur ordinateur, avec des entreprises fictives"),
      telephone("jobtrack-telephone", "Accueil sur téléphone : ce qu’il y a à faire aujourd’hui"),
    ],
    galerie: [
      telephone("jobtrack-liste", "Candidatures et leur avancement"),
      telephone("jobtrack-relances", "Relances à faire, les plus en retard d’abord"),
    ],
  },
  {
    slug: "cv-target",
    resume: "Un CV adapté à chaque offre.",
    nom: "CV Target",
    type: "outil",
    formats: ["Site web"],
    cadre: "Projet personnel",
    pourQui: "Toute personne qui postule à des offres différentes.",
    probleme: "Réécrire son CV à chaque candidature prend du temps.",
    reponse: "On remplit son parcours une fois. L’IA propose une version ciblée pour l’offre, à relire puis à exporter en PDF.",
    captures: [
      ordinateur("cv-target-ordinateur", "Accueil sur ordinateur : les quatre étapes, de la source à l’export"),
      telephone("cv-target-telephone", "Le même accueil sur téléphone, avec un profil fictif"),
    ],
    galerie: [],
  },
  {
    slug: "modele-restaurant",
    resume: "Les horaires, la carte, puis une table à réserver.",
    nom: "Site d’un restaurant",
    lien: "/exemples/restaurant/index.html",
    type: "site",
    formats: ["Site web"],
    cadre: "Modèle de démonstration, avec des textes d’exemple",
    pourQui: "Un restaurant qui veut montrer sa carte et remplir ses tables.",
    probleme: "Trouver la carte et les horaires en quelques secondes, depuis un téléphone.",
    reponse: "Le nom, la salle et les jours d’ouverture dès l’arrivée. Ensuite la carte avec ses prix, l’ambiance, et une table en trois touches.",
    captures: [
      ordinateur("sel-sarments-accueil-v2-ordinateur", "Accueil du site d’exemple : le nom, les jours d’ouverture et la salle éclairée le soir"),
      telephone("sel-sarments-accueil-v2-telephone", "Le même accueil sur téléphone"),
    ],
    galerie: [
      ordinateur("sel-sarments-carte-v2", "La carte avec les photos des plats et des prix inventés"),
      telephone("sel-sarments-table-v2", "La réservation : le jour, l’heure et le nombre de personnes"),
    ],
  },
  {
    slug: "modele-plombier",
    resume: "Du dépannage à la pompe à chaleur.",
    nom: "Site d’un plombier",
    lien: "/exemples/plombier/index.html",
    type: "site",
    formats: ["Site web"],
    cadre: "Modèle de démonstration, avec des textes d’exemple",
    pourQui: "Un plombier chauffagiste qui dépanne, mais veut aussi vendre de plus gros chantiers.",
    probleme: "Aider quelqu’un de pressé, et convaincre celui qui prépare des travaux.",
    reponse: "On choisit son besoin et le premier conseil s’affiche. Puis la pompe à chaleur, les qualifications, et une partie pour les particuliers, les entreprises et les collectivités.",
    captures: [
      ordinateur("maison-clapet-accueil-v2-ordinateur", "Accueil du site d’exemple : une promesse, et quatre besoins au choix"),
      telephone("maison-clapet-accueil-v2-telephone", "Le même accueil sur téléphone"),
    ],
    galerie: [
      ordinateur("maison-clapet-pompe-a-chaleur", "La pompe à chaleur expliquée en quatre étapes"),
      telephone("maison-clapet-publics", "Particuliers, entreprises ou collectivités, au choix"),
    ],
  },
  {
    slug: "modele-bateaux",
    resume: "Choisir un bateau et voir le prix aussitôt.",
    nom: "Site de location de bateaux",
    lien: "/exemples/bateaux/index.html",
    type: "site",
    formats: ["Site web"],
    cadre: "Modèle de démonstration, avec des textes d’exemple",
    pourQui: "Un loueur de bateaux, de vélos ou de matériel.",
    probleme: "Comparer, connaître le prix et réserver sans passer un appel.",
    reponse: "On choisit un bateau et une durée, et le prix se calcule tout de suite. Une carte dessinée montre où aller.",
    captures: [
      ordinateur("bordee-bleue-accueil-v2-ordinateur", "Accueil du site d’exemple : coucher de soleil sur le pont de l’Île de Ré"),
      telephone("bordee-bleue-accueil-v2-telephone", "Le même accueil sur téléphone"),
    ],
    galerie: [
      ordinateur("bordee-bleue-flotte", "Trois bateaux en photo, avec des prix inventés"),
      telephone("bordee-bleue-sorties", "La carte des sorties, de l’Île de Ré à Fort Boyard"),
    ],
  },
  {
    slug: "tableau-ventes",
    resume: "Les ventes d’une boutique, d’un coup d’œil.",
    nom: "Tableau de ventes",
    type: "outil",
    formats: ["Site web"],
    cadre: "Démonstration, avec des chiffres inventés",
    pourQui: "Une boutique qui veut suivre ses ventes sans ouvrir un tableur.",
    probleme: "Savoir ce qui se vend, quand, et ce qu’il faut recommander.",
    reponse: "Les ventes par jour ou par mois, le panier moyen, les meilleurs produits et les stocks bas.",
    lien: "/exemples/tableau-ventes/index.html",
    captures: [
      ordinateur("tableau-ventes-ordinateur", "Tableau de ventes sur ordinateur : quatre chiffres clés et la courbe des trente derniers jours"),
      telephone("tableau-ventes-telephone", "Le même tableau sur téléphone"),
    ],
    galerie: [ordinateur("tableau-ventes-annee", "Les ventes de l’année, mois par mois")],
  },
  {
    slug: "affiche-ciel-ouvert",
    resume: "Une affiche A2 à modifier dans la page.",
    nom: "Affiche « Ciel ouvert »",
    type: "identite",
    formats: ["Identité visuelle"],
    cadre: "Démonstration, pour un événement inventé",
    pourQui: "Une association ou un commerce qui annonce un événement.",
    probleme: "Changer une date ou un lieu sans refaire toute l’affiche.",
    reponse: "Une affiche au format A2, avec sa grille et ses marges d’impression. On touche un texte pour le changer, puis on la garde en PDF.",
    lien: "/exemples/affiche/index.html",
    captures: [
      image("affiche-ciel-ouvert", "Affiche « Ciel ouvert » : deux personnes et une lunette devant un grand soleil orange", 1440, 900),
      telephone("affiche-telephone", "L’affiche sur téléphone, avec les boutons pour montrer la grille et imprimer"),
    ],
    galerie: [image("affiche-reperes", "L’affiche avec sa grille, la ligne de coupe et la zone sûre pour les textes", 1064, 1500)],
  },
  {
    slug: "charte-graphique",
    resume: "Mes deux logos, mes couleurs et leurs règles.",
    nom: "Ma charte graphique",
    type: "identite",
    formats: ["Identité visuelle", "Site web"],
    cadre: "Projet personnel",
    pourQui: "Un développeur, un partenaire ou un imprimeur qui utilise mon image.",
    probleme: "Un logo mal posé ou une couleur approximative, et l’on ne reconnaît plus la marque.",
    reponse: "Une page qui montre ce qui est permis et ce qui ne l’est pas. Les logos, la police et les couleurs se téléchargent d’un coup.",
    lien: "/charte",
    captures: [
      ordinateur("charte-bf-et-cameleon", "Le logo BF sur son fond orange et sans fond, présenté sur fond sombre et sur fond clair"),
      telephone("charte-regles-logo", "Ce qui est permis et interdit avec les logos, sur téléphone"),
    ],
    galerie: [ordinateur("charte-six-couleurs", "Les six couleurs avec leurs codes pour l’écran et pour l’impression")],
  },
  {
    slug: "guide-interactif",
    resume: "Un guide pas à pas, avec des questions.",
    nom: "Guide interactif",
    type: "outil",
    formats: ["Site web"],
    cadre: "Projet personnel",
    pourQui: "Toute personne curieuse de ce qui se passe derrière un site.",
    probleme: "Un long texte technique se lit mal et s’oublie vite.",
    reponse: "Des chapitres courts, une question pour vérifier, une recherche et une barre qui montre l’avancée.",
    captures: [
      ordinateur("guide-interactif-ordinateur", "Premier chapitre du guide sur ordinateur, avec le sommaire à gauche"),
      telephone("guide-interactif-telephone", "Une question à trois réponses, sur téléphone"),
    ],
    galerie: [],
  },
];

/** Montrées en grand : sur l'accueil et en tête de la page des réalisations. */
export const vedettes = realisations.slice(0, 7);
