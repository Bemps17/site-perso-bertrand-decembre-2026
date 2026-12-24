import type { Etape } from "@/content/accueil";

/** Page locale : elle vise « création de site internet à La Rochelle » (docs/SEO.md). */
export const laRochelle = {
  chemin: "/creation-site-internet-la-rochelle",
  recherche: "Création de site internet à La Rochelle",
  description:
    "Un site pour votre commerce ou votre activité, par un créateur de La Rochelle. On en parle au téléphone, puis sur place si le projet s’y prête.",
  titre: "Votre site internet, créé à La Rochelle.",
  texte: "Je crée des sites pour les artisans, les commerces et les indépendants d’ici. On en parle au téléphone, puis on peut se voir sur place.",
  photo: "Le pont de l’île de Ré, au coucher du soleil",
  rendezVous: {
    titre: "Comment on commence",
    etapes: [
      { icone: "rappel", titre: "Vous laissez votre numéro", texte: "Je vous rappelle sous 24 heures. Vous me racontez votre métier et ce qu’il vous faut." },
      { icone: "lieu", titre: "On se voit, si c’est utile", texte: "Quand le projet s’y prête, je viens voir votre lieu, votre travail et ce que vos clients demandent." },
      { icone: "devis", titre: "Vous recevez un devis", texte: "Il est gratuit. Vous connaissez le prix avant de commencer." },
    ] satisfies Etape[],
  },
  preuve: {
    slug: "hangar-8",
    titre: "Déjà fait tout près",
    voir: "Voir ce projet",
  },
  questions: [
    {
      question: "Vous déplacez-vous ?",
      reponse: "Oui, à La Rochelle et autour, quand le projet s’y prête. On en décide au téléphone. Sinon, tout se fait à distance.",
    },
    {
      question: "Je n’ai pas de photos, c’est grave ?",
      reponse: "Non. Si je crée votre site et que vous n’avez pas le temps, je peux venir en prendre : votre équipe, votre lieu, votre travail. C’est en option, sur devis.",
    },
    {
      question: "Mon site sera-t-il trouvé sur Google ?",
      reponse: "Je règle votre site et votre fiche Google pour les recherches de votre ville. Personne ne peut garantir une place, mais on part sur de bonnes bases.",
    },
  ],
} as const;

/** La phrase qui mène à la page, sur l'accueil et sur les offres. */
export const deplacement = {
  texte: "Vous êtes à La Rochelle ou autour ?",
  lien: "On peut se voir",
} as const;
