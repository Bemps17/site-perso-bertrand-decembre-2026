/** Textes des deux pages d'offres. Les prix restent dans `src/content/tarifs`. */
import type { NomIcone } from "@/components/ui/icone";
import type { TypeOffre } from "@/content/tarifs";

export type Offre = {
  pour: TypeOffre;
  /** Titre dans les résultats de recherche. */
  recherche: string;
  description: string;
  titre: string;
  texte: string;
  /** Réalisation montrée en haut de page. */
  preuve: string;
  besoins: {
    titre: string;
    liste: readonly { icone: NomIcone; avant: string; apres: string; preuve?: string }[];
  };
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
      reponse: "Non. On part de ce que vous me racontez au téléphone, et on voit ensemble quelles photos il vous faut.",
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
