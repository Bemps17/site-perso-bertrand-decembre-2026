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
      {
        icone: "photo",
        avant: "Vous n’avez pas le temps de le faire vivre",
        apres: "En complément du site, je peux m’occuper de photos, de petites vidéos et de vos publications. On en discute, et c’est chiffré dans le devis.",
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
      reponse: "Non. On part de ce que vous me racontez au téléphone. Si vous n’avez pas de photos, je peux venir en faire pour le site, quand le projet le demande. Vos employés n’y figurent qu’avec leur accord écrit.",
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

/** Un accompagnement, pas une formation : ni programme, ni évaluation, ni attestation (docs/PRODUIT.md, « Coup de main »). */
export const aide: Offre = {
  pour: "aide",
  recherche: "Accompagnement à l’IA pour entreprises à La Rochelle",
  description:
    "Un coup de main pour vous servir de l’IA et des outils d’aujourd’hui, sur vos propres tâches. Bertrand Fouquet, La Rochelle et à distance.",
  titre: "L’IA, expliquée simplement.",
  texte: "J’aide les entreprises à se servir de l’IA et des outils d’aujourd’hui, à La Rochelle et à distance. Je les règle avec vous, et je vous montre ce qui peut vous servir.",
  besoins: {
    titre: "Où je peux vous aider",
    liste: [
      { icone: "ia", avant: "Vous servir de l’IA", apres: "Écrire un courrier, résumer un document, chercher une idée. Et savoir ce qu’il ne faut pas lui confier." },
      { icone: "automatiser", avant: "Automatiser ce qui se répète", apres: "On repère une tâche qui revient chaque semaine, et je règle l’outil qui la fait pour vous." },
      { icone: "reseaux", avant: "Faire vivre vos réseaux", apres: "Quoi publier, à quel rythme, et comment préparer vos publications à l’avance." },
      { icone: "recherche", avant: "Être trouvé sur Google", apres: "On met à jour votre fiche Google et vos pages ensemble. Vous savez ensuite quoi y changer." },
    ],
  },
  etapes: [
    deroule.etapes[0],
    { icone: "maquette", titre: "Je règle les outils", texte: "On choisit ceux qui vous servent vraiment, et je les prépare pour votre activité." },
    { icone: "valide", titre: "Je vous montre", texte: "Directement sur votre travail du jour. À distance, ou sur place quand le projet le demande." },
  ],
  questions: [
    {
      question: "Faut-il être à l’aise avec l’informatique ?",
      reponse: "Non. Si vous savez envoyer un message, on peut commencer.",
    },
    {
      question: "Est-ce une formation ?",
      reponse: "Non, c’est un coup de main sur vos propres outils : pas de programme ni d’attestation. Le CPF ne peut donc pas le payer.",
    },
    {
      question: "Pouvez-vous le faire à ma place ?",
      reponse: "Souvent, oui. Je peux créer l’outil qui automatise la tâche. Et si je fais votre site, je peux aussi m’occuper de vos publications.",
    },
  ],
};
