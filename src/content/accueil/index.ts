import type { NomIcone } from "@/components/ui/icone";

/** Textes de l'accueil. Plafonds de mots : docs/PRODUIT.md, vérifiés par `accueil.test.ts`. */
/** Phrases de Bertrand, 24 et 26 décembre 2026 : rien d'autre sur le premier écran. */
export const premierEcran = {
  nom: "Bertrand Fouquet",
  metier: "Caméléon du numérique",
  suite: "Votre activité mérite un site web à la hauteur de votre savoir-faire.",
} as const;

export const arrivee = {
  descendre: "Voir mes réalisations",
  choisir: "Voir un site s’adapter à un métier",
  exemples: "Quelques exemples parmi d’autres. Votre métier n’y est pas ? On part de vos besoins.",
  devis: "Parlez-moi de votre métier",
  essayer: "Ouvrir un site d’exemple",
} as const;

export const travaux = {
  titre: "Déjà construits",
  liste: "Réalisations, à faire défiler",
  precedent: "Réalisation précédente",
  suivant: "Réalisation suivante",
  ouvrir: "L’essayer",
  page: "Ouvrir la page",
  toutes: "Toutes mes réalisations",
} as const;

export const offres = {
  titre: "Comment je peux vous aider",
  liste: [
    {
      icone: "site",
      besoin: "« Il me faut un site. »",
      reponse: "Un site clair, rapide sur téléphone, que vos clients comprennent tout de suite.",
      page: { href: "/sites-web", texte: "Les sites web" },
      exemples: ["Site vitrine", "Refonte d’un site existant", "Référencement local", "Photos et vidéos en complément"],
    },
    {
      icone: "appli",
      besoin: "« On perd du temps avec nos papiers. »",
      reponse: "Une petite appli faite pour votre façon de travailler, sur téléphone et ordinateur.",
      page: { href: "/outils-sur-mesure", texte: "Les applis sur mesure" },
      exemples: ["Suivi des clients et des devis", "Planning et rendez-vous", "Tâches répétitives automatisées"],
    },
    {
      icone: "identite",
      besoin: "« Il me faut un logo. »",
      reponse: "Une image qu’on reconnaît partout, de l’enseigne à la carte de visite.",
      page: { href: "/identite-visuelle", texte: "L’identité visuelle" },
      exemples: ["Logo et charte graphique", "Enseigne et vitrine", "Fichiers prêts pour l’imprimeur"],
    },
  ],
  /** Plus discrète, sous les trois autres. */
  suite: {
    icone: "aide",
    besoin: "« L’IA, je n’y comprends rien. »",
    reponse: "Je vous montre comment vous en servir, sur vos propres tâches.",
    page: { href: "/aide-ia", texte: "Se faire aider avec l’IA" },
  },
} as const;

export type Etape = { icone: NomIcone; titre: string; texte: string };

export const deroule = {
  titre: "Comment ça se passe",
  etapes: [
    { icone: "rappel", titre: "On en parle", texte: "Je vous rappelle, vous me racontez. Vous recevez ensuite un devis gratuit." },
    { icone: "maquette", titre: "Vous voyez avant", texte: "Je dessine une maquette. Rien n’est développé avant votre accord." },
    { icone: "lancement", titre: "Vous testez, je mets en ligne", texte: "On ajuste ensemble, puis je vous montre comment vous en servir." },
  ],
} as const;

export const bertrand = {
  titre: "Une seule personne au bout du fil",
  texte:
    "J’ai passé plus de dix ans au contact des clients avant de créer des sites. Aujourd’hui, des agents IA écrivent une grande partie du code sous ma direction. Je conçois, je relis, je teste, et c’est moi qui réponds du résultat.",
  page: { href: "/a-propos", texte: "Qui je suis" },
} as const;

export const questions = {
  titre: "Vos questions",
  tarifs: {
    question: "Combien ça coûte ?",
    reponse: "Cela dépend du projet, et vous connaissez le prix avant de commencer. Voici mes prix de départ.",
    /** Une offre sans prix publié. */
    surDevis: "Cela dépend de ce qu’il vous faut. Le devis est gratuit, et vous connaissez le prix avant de commencer.",
  },
  liste: [
    {
      question: "Le site sera-t-il à moi ?",
      reponse:
        "Oui. L’hébergement et le nom de domaine sont à votre nom. Vous pouvez modifier le site vous-même ou le confier à quelqu’un d’autre.",
    },
    {
      question: "Combien de temps faut-il ?",
      reponse:
        "Le délai est écrit dans le devis. Si c’est urgent, on met d’abord en ligne un site simple, puis on le complète.",
    },
    {
      question: "Et après la mise en ligne ?",
      reponse: "Vous m’appelez quand vous en avez besoin, sans abonnement. Le temps passé est facturé 45 € de l’heure.",
    },
  ],
} as const;

export const fin = {
  titre: "Parlons de votre projet.",
  texte: "Laissez votre numéro, je vous rappelle sous 24\u00a0heures.",
} as const;
