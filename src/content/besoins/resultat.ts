import type { CodeSolution } from "@/lib/besoins/valeurs";

/** Ce que Bertrand lit dans le résultat. Seule l'explication est faite pour être lue au client. */
export const A_ETUDIER = {
  sante: "Le client garde des informations de santé : leur hébergement est réglementé.",
  "deux-projets": "Un catalogue et un suivi de dossier : ce sont deux projets en un.",
} as const;
export type Motif = keyof typeof A_ETUDIER;

export const POURQUOI = {
  dossier: "Ses clients ont besoin d’un espace pour des documents ou un suivi de dossier.",
  catalogue: "Il vend des produits d’un catalogue.",
  commandes: "La boutique suit déjà les commandes : pas besoin d’un espace client à part.",
  modifie: "Le contenu change souvent, et c’est lui ou un salarié qui s’en occupe.",
  prestataire: "Le contenu change souvent, mais c’est vous qui faites les changements.",
  peu: "Le contenu change peu : inutile de lui faire gérer un outil.",
  gestionInconnue: "Le contenu change souvent, mais on ne sait pas encore qui s’en occupera.",
  frequenceInconnue: "On ne sait pas encore si le contenu changera souvent : le plus simple d’abord.",
  rdv: "Il veut des réservations en ligne.",
  paiement: "Il veut encaisser un acompte ou une prestation en ligne.",
} as const;

/** Pourquoi montrer un deuxième projet, selon le projet conseillé. */
export const ALTERNATIVE: Record<Exclude<CodeSolution, "ESPACE_CLIENT">, string> = {
  VITRINE_FIXE: "S’il préfère, un jour, changer lui-même ses textes et ses photos.",
  VITRINE_MODIFIABLE: "Plus simple, s’il préfère vous confier les changements.",
  BOUTIQUE: "Plus simple : peu de produits, ni stock ni livraison. Un lien de paiement peut suffire.",
};

export const ALERTE = {
  rdvPlusieurs: "Rendez-vous pour plusieurs personnes : offre payante à vérifier.",
  budgetCreation: "Budget à discuter : son budget de création est sous votre tarif.",
  budgetMois: "Budget à discuter : son budget par mois est sous le coût des outils.",
} as const;

export const CLARIFIER = {
  neSaitPas: (question: string) => `« Je ne sais pas » à la question « ${question} »`,
  budgetCreation: "« Je ne sais pas » pour le budget de création",
  budgetMois: "« Je ne sais pas » pour le budget par mois",
  acheter: "Le visiteur doit pouvoir acheter, mais le paiement en ligne est à « Non ».",
  rdv: "Le visiteur doit pouvoir prendre rendez-vous, mais la réservation en ligne est à « Non ».",
  espace: "Le visiteur doit accéder à son espace, mais l’espace client est à « Non ».",
  commandes: "Ses clients doivent suivre leurs commandes, mais il ne vend pas de catalogue en ligne.",
  donnees: "Il veut un suivi de dossier, mais dit ne garder aucune information sur ses clients.",
  produits: "Le nombre de produits n’est pas précisé.",
  adresse: "Il a déjà un site : demander s’il possède aussi son adresse.",
} as const;

export const PREVOIR = { reserver: "Réservation en ligne", vendre: "Vente en ligne", espace: "Espace client", langue: "Une autre langue" } as const;

/** Cinquième phrase de l'explication. */
export const AVEC_OPTIONS = (permet: readonly string[]) => `Vos clients pourront aussi ${permet.join(" et ")}.`;
export const SANS_OPTION = "Si vos besoins grandissent, nous pourrons compléter le site plus tard.";
