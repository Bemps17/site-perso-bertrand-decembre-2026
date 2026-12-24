/** Textes des pages d'offres. Les prix restent dans `src/content/tarifs`. */
import type { NomIcone } from "@/components/ui/icone";
import { deroule, type Etape } from "@/content/accueil";
import type { TypeOffre } from "@/content/tarifs";

export type Offre = {
  pour: TypeOffre;
  /** Titre dans les résultats de recherche. */
  recherche: string;
  description: string;
  titre: string;
  texte: string;
  /** Réalisation montrée en haut de page. Absente tant qu’il n’y a rien de vrai à montrer. */
  preuve?: string;
  besoins: {
    titre: string;
    liste: readonly { icone: NomIcone; avant: string; apres: string; preuve?: string }[];
  };
  /** Les trois étapes, quand celles de l'accueil, écrites pour un site, ne conviennent pas. */
  etapes?: readonly Etape[];
  questions: readonly { question: string; reponse: string }[];
};

export const textesOffres = {
  voir: "Voir ce projet",
  voirExemple: "Voir un exemple",
} as const;

export const sitesWeb: Offre = {
  pour: "site",
  recherche: "Création et refonte de site internet à La Rochelle",
  description:
    "Un site clair, rapide sur téléphone et à votre nom. Création et refonte par Bertrand Fouquet, designer et développeur à La Rochelle.",
  titre: "Un site clair, qui vous ressemble.",
  texte: "Je crée des sites internet à La Rochelle et à distance. Vos clients voient tout de suite ce que vous faites et comment vous joindre.",
  preuve: "modele-paysagiste",
  besoins: {
    titre: "Où en êtes-vous ?",
    liste: [
      {
        icone: "site",
        avant: "Vous n’avez pas de site",
        apres: "Une page suffit souvent pour commencer : qui vous êtes, ce que vous faites, comment vous appeler.",
      },
      {
        icone: "refonte",
        avant: "Votre site a vieilli",
        apres: "On garde ce qui marche et on refait le reste, en commençant par l’affichage sur téléphone.",
      },
      {
        icone: "recherche",
        avant: "On ne vous trouve pas sur Google",
        apres: "Je règle votre site et votre fiche Google pour les recherches de votre ville. Personne ne peut garantir une place, mais on part sur de bonnes bases.",
      },
      {
        icone: "rappel",
        avant: "Vous répétez les mêmes choses au téléphone",
        apres: "Le site prend les rendez-vous et les demandes de devis à votre place.",
      },
    ],
  },
  questions: [
    {
      question: "Le site sera-t-il à moi ?",
      reponse: "Oui. L’hébergement et le nom de domaine sont à votre nom, et vous pouvez confier le site à quelqu’un d’autre.",
    },
    {
      question: "Je n’ai ni textes ni photos, c’est grave ?",
      reponse: "Non. On part de ce que vous me racontez au téléphone, et je peux venir prendre les photos quand le projet le demande.",
    },
  ],
};

export const outils: Offre = {
  pour: "appli",
  recherche: "Application métier sur mesure à La Rochelle",
  description:
    "Une petite appli faite pour votre façon de travailler : heures, clients, budget. Sur téléphone et ordinateur, par Bertrand Fouquet, La Rochelle.",
  titre: "Une appli faite pour votre travail.",
  texte: "Une application métier remplace un cahier, un tableau ou des papiers qui se perdent. Seulement ce qu’il vous faut, sur téléphone et ordinateur.",
  preuve: "pointeuse",
  besoins: {
    titre: "Ce qu’elle remplace",
    liste: [
      {
        icone: "heures",
        avant: "La feuille d’heures",
        apres: "Un seul bouton pour pointer. Les totaux se calculent tout seuls.",
        preuve: "pointeuse",
      },
      {
        icone: "budget",
        avant: "Le tableau du budget",
        apres: "Ce qu’il reste ce mois-ci s’affiche en grand, puis le détail par catégorie.",
        preuve: "budget",
      },
      {
        icone: "agenda",
        avant: "L’agenda, les tâches et les notes, chacun de son côté",
        apres: "Tout au même endroit, avec des rappels sur le téléphone.",
        preuve: "zenith",
      },
      {
        icone: "clients",
        avant: "Le fichier clients",
        apres: "Vos contacts, vos devis et vos relances dans une même liste, partout avec vous.",
      },
    ],
  },
  questions: [
    {
      question: "Me faut-il aussi un site ?",
      reponse: "Non, l’appli se commande seule. On pourra ajouter un site plus tard si vous en avez besoin.",
    },
    {
      question: "Comment l’installe-t-on ?",
      reponse: "Vous ouvrez une adresse et vous l’ajoutez à votre écran d’accueil, sur iPhone, Android ou ordinateur. Pas de magasin d’applis.",
    },
  ],
};

export const identite: Offre = {
  pour: "identite",
  recherche: "Création de logo et charte graphique à La Rochelle",
  description:
    "Logo, charte graphique, enseigne, cartes et affiches : une image cohérente, préparée pour l’imprimeur. Bertrand Fouquet, La Rochelle.",
  titre: "De l’enseigne à la carte de visite.",
  texte: "Je crée des logos et des identités visuelles à La Rochelle et à distance. On vous reconnaît sur la façade, sur le papier et à l’écran.",
  preuve: "hangar-8",
  besoins: {
    titre: "Ce que je crée",
    liste: [
      {
        icone: "identite",
        avant: "Votre logo",
        apres: "Lisible en grand sur un mur comme en tout petit sur un téléphone, en couleur et en noir et blanc.",
      },
      {
        icone: "charte",
        avant: "Votre charte graphique",
        apres: "Vos couleurs, vos polices et la façon de s’en servir, réunies dans un document simple à transmettre.",
      },
      {
        icone: "enseigne",
        avant: "Votre enseigne et votre vitrine",
        apres: "Vous voyez le projet sur une photo de votre façade avant de lancer la fabrication.",
        preuve: "hangar-8",
      },
      {
        icone: "imprimes",
        avant: "Vos cartes, flyers et affiches",
        apres: "Je prépare les fichiers et j’échange directement avec l’imprimeur : formats, couleurs, épreuves.",
      },
    ],
  },
  etapes: [
    deroule.etapes[0],
    { icone: "maquette", titre: "Vous voyez avant", texte: "Je place le logo sur vos vrais supports. Rien ne part à l’impression avant votre accord." },
    { icone: "envoyer", titre: "Vous recevez vos fichiers", texte: "Pour l’écran et pour l’imprimeur, avec les règles pour bien s’en servir." },
  ],
  questions: [
    {
      question: "J’ai déjà un logo, on peut le garder ?",
      reponse: "Oui. Je peux le redessiner proprement si le fichier est abîmé, puis créer les couleurs et les supports autour.",
    },
    {
      question: "L’impression est-elle comprise ?",
      reponse: "Le devis sépare ma création du prix de l’imprimeur ou du fabricant d’enseignes. Vous savez ce que vous payez, et à qui.",
    },
    {
      question: "Me faut-il aussi un site ?",
      reponse: "Non, un logo se commande seul. Si vous voulez un site ensuite, il reprendra les mêmes couleurs.",
    },
  ],
};

export const contenu: Offre = {
  pour: "contenu",
  recherche: "Photos, vidéos et réseaux sociaux à La Rochelle",
  description:
    "Photos de votre équipe et de vos lieux, petites vidéos, publications : du contenu pour votre site et vos réseaux. Bertrand Fouquet, La Rochelle.",
  titre: "Montrez votre travail.",
  texte: "Je fais des photos et des vidéos pour les entreprises, à La Rochelle, et je les publie sur votre site et vos réseaux sociaux.",
  besoins: {
    titre: "Ce que je peux faire",
    liste: [
      { icone: "photo", avant: "Vos photos", apres: "Votre équipe, vos lieux, vos gestes. On voit qui vous êtes avant même de vous appeler." },
      { icone: "video", avant: "Vos petites vidéos", apres: "Un chantier qui avance, un produit, un métier expliqué en quelques secondes." },
      { icone: "reseaux", avant: "Vos réseaux sociaux", apres: "Je prépare et je publie pour vous, comme un community manager. Vous relisez avant." },
      { icone: "automatiser", avant: "Vos publications, sans y penser", apres: "On les prépare à l’avance, avec l’aide de l’IA si vous le souhaitez, et elles partent toutes seules aux jours choisis." },
    ],
  },
  etapes: [
    deroule.etapes[0],
    { icone: "photo", titre: "On crée le contenu", texte: "Je viens sur place quand le projet le demande. Sinon, je pars de vos propres images." },
    { icone: "envoyer", titre: "Vous validez, je publie", texte: "Sur votre site, sur vos réseaux ou sur les deux. Rien ne paraît sans votre accord." },
  ],
  questions: [
    {
      question: "Venez-vous chez moi ?",
      reponse: "Oui, quand le projet le demande. On en parle d’abord au téléphone, et le déplacement est prévu dans le devis.",
    },
    {
      question: "Peut-on photographier mes employés ?",
      reponse: "Oui, si chacun est d’accord. Il faut un accord écrit par personne, qui dit où les images seront montrées. On le prépare avant la séance.",
    },
    {
      question: "Me faut-il aussi un site ?",
      reponse: "Non. Les photos et les vidéos peuvent servir seulement à vos réseaux, ou à un site que vous avez déjà.",
    },
  ],
};

/**
 * Aucun financement, aucune certification ni aucun diplôme promis : la publicité d’une formation ne doit pas
 * induire en erreur (Code du travail, L6352-13). Démarches de Bertrand : docs/PRODUIT.md, « Formations ».
 */
export const formations: Offre = {
  pour: "formation",
  recherche: "Formation à l’IA pour les entreprises à La Rochelle",
  description:
    "Apprendre à se servir de l’IA, à publier sur ses réseaux et à être trouvé sur Google, sur vos propres tâches. Bertrand Fouquet, La Rochelle.",
  titre: "L’IA, expliquée simplement.",
  texte: "Je forme les entreprises à l’IA, à La Rochelle et à distance. Je m’en sers pour créer mes sites et mes applis, et je vous montre ce qui peut vous servir.",
  besoins: {
    titre: "Ce qu’on peut voir ensemble",
    liste: [
      { icone: "ia", avant: "Vous servir de l’IA", apres: "Écrire un courrier, résumer un document, chercher une idée. Et savoir ce qu’il ne faut pas lui confier." },
      { icone: "automatiser", avant: "Automatiser ce qui se répète", apres: "Repérer les tâches qui reviennent chaque semaine, puis en confier une à un outil." },
      { icone: "reseaux", avant: "Faire vivre vos réseaux", apres: "Quoi publier, à quel rythme, et comment préparer ses publications à l’avance." },
      { icone: "recherche", avant: "Être trouvé sur Google", apres: "Votre fiche Google, vos pages, vos textes : ce que vous pouvez améliorer vous-même sur votre site." },
    ],
  },
  etapes: [
    { icone: "rappel", titre: "On en parle", texte: "Vous me dites où vous en êtes. Vous recevez ensuite un programme et un devis gratuit." },
    { icone: "maquette", titre: "On part de vos tâches", texte: "Vos courriers, vos photos, votre site servent d’exercices." },
    { icone: "valide", titre: "Vous pratiquez", texte: "Vous faites, je guide. À distance, ou sur place quand le projet le demande." },
  ],
  questions: [
    {
      question: "Faut-il être à l’aise avec l’informatique ?",
      reponse: "Non. Si vous savez envoyer un message, on peut commencer.",
    },
    {
      question: "Est-ce finançable ?",
      reponse: "Pas pour le moment : ni par le CPF, ni par un organisme de financement. Vous réglez la formation directement.",
    },
    {
      question: "Pouvez-vous le faire à ma place ?",
      reponse: "Oui. Je peux tenir vos réseaux ou créer l’outil qui automatise la tâche. Vous choisissez ce que vous gardez.",
    },
  ],
};
