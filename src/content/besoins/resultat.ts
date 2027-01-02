import type { CodeSolution } from "@/lib/besoins/valeurs";

/** Ce que Bertrand lit dans le résultat. Seule l'explication est faite pour être lue au client. */
export const A_ETUDIER = {
  sante: "Le client garde des informations de santé : leur hébergement est réglementé.",
  "deux-projets": "Un catalogue et un suivi de dossier : ce sont deux projets en un.",
  libre: "Le client a expliqué son besoin avec ses mots, sans répondre aux questions : à lire, puis à voir avec lui.",
} as const;
export type Motif = keyof typeof A_ETUDIER;

export const POURQUOI = {
  dossier: "Ses clients ont besoin d’un espace pour des documents ou un suivi de dossier.",
  catalogue: "Il vend des produits d’un catalogue.",
  commandes: "La boutique suit déjà les commandes : pas besoin d’un espace client à part.",
  modifie: "Le contenu change souvent, et quelqu’un de l’entreprise s’en occupe.",
  plusieurs: "Plusieurs personnes modifient le site : chacune a besoin de son accès.",
  etapeVitrine: "D’abord un site public, pour être trouvé et recevoir des demandes.",
  temps: (taches: readonly string[]) => `Il perd du temps sur : ${taches.join(", ")}.`,
  prestataire: "Le contenu change souvent, mais c’est vous qui faites les changements.",
  peu: "Le contenu change peu : inutile de lui faire gérer un outil.",
  gestionInconnue: "Le contenu change souvent, mais on ne sait pas encore qui s’en occupera.",
  frequenceInconnue: "On ne sait pas encore si le contenu changera souvent : le plus simple d’abord.",
  outil: "Il cherche un outil ou une appli pour son travail.",
  rdv: "Il veut des réservations en ligne.",
  paiement: "Il veut encaisser un acompte ou une prestation en ligne.",
} as const;

/** Pourquoi montrer un deuxième projet, selon le projet conseillé. */
export const ALTERNATIVE: Record<Exclude<CodeSolution, "ESPACE_CLIENT" | "OUTIL_SUR_MESURE">, string> = {
  VITRINE_FIXE: "S’il préfère, un jour, changer lui-même ses textes et ses photos.",
  VITRINE_MODIFIABLE: "Plus simple, s’il préfère vous confier les changements.",
  BOUTIQUE: "Plus simple : peu de produits, ni stock ni livraison. Un lien de paiement peut suffire.",
};

export const ALERTE = {
  rdvPlusieurs: "Rendez-vous pour plusieurs personnes : offre payante à vérifier.",
  budgetCreation: "Budget à discuter : son budget de création est sous votre tarif.",
  budgetMois: "Budget à discuter : son budget par mois est sous le coût des outils.",
  perdLaMain: "Avec ce choix, il ne pourra plus rien modifier lui-même, alors qu’il le souhaite.",
} as const;

export const CLARIFIER = {
  libre: "Il a aussi écrit son besoin avec ses mots : le lire, les règles n’en tiennent pas compte.",
  neSaitPas: (question: string) => `« Je ne sais pas » à la question « ${question} »`,
  budgetCreation: "« Je ne sais pas » pour le budget de création",
  budgetMois: "« Je ne sais pas » pour le budget par mois",
  ouiEtNon: (question: string) => `« Non » et une autre réponse à la fois, à la question « ${question} »`,
  logiciel: "Demander le nom de son logiciel de facturation, pour savoir s’il peut être relié au site.",
  siteActuel: "Il a déjà un site : le garder, ou le refaire ?",
  acheter: "Le visiteur doit pouvoir acheter, mais le paiement en ligne est à « Non ».",
  rdv: "Le visiteur doit pouvoir prendre rendez-vous, mais la réservation en ligne est à « Non ».",
  espace: "Le visiteur doit accéder à son espace, mais l’espace client est à « Non ».",
  commandes: "Ses clients doivent suivre leurs commandes, mais il ne vend pas de catalogue en ligne.",
  donnees: "Il veut un suivi de dossier, mais dit ne garder aucune information sur ses clients.",
  envoiDocuments: "Il garde des documents : lui demander comment ses clients les reçoivent aujourd’hui.",
  produits: "Le nombre de produits n’est pas précisé.",
  adresse: "Il a déjà un site : demander s’il possède aussi son adresse.",
} as const;

export const PREVOIR = { reserver: "Réservation en ligne", vendre: "Vente en ligne", espace: "Espace client", langue: "Une autre langue" } as const;

/** Qui peut faire quoi, du plus large au plus limité. */
export const ACCES = {
  prestataire: "Vous : tout, réglages compris",
  client: "Le gérant : les contenus et les accès des autres",
  associe: "Son associé : comme le gérant",
  salarie: "Un salarié : ajoute des contenus, sans toucher aux réglages",
  clients: "Ses clients : seulement leur propre dossier",
} as const;

export const PACK_PAR_MOIS = (nom: string) => `${nom}, par mois`;

/** Cinquième phrase de l'explication. */
export const AVEC_OPTIONS = (permet: readonly string[]) => `Vos clients pourront aussi ${permet.join(" et ")}.`;
export const SANS_OPTION = "Si vos besoins grandissent, nous pourrons ajouter la suite plus tard.";
