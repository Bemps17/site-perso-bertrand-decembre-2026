/** Réponses possibles du questionnaire « Besoins ». Les mots affichés sont dans src/content/besoins. */
export const CHOIX = {
  but: ["contact", "rdv", "acheter", "informer", "espace", "outil"],
  existant: ["site", "adresse", "email", "reseau", "logo", "rien"],
  frequence: ["presque-jamais", "par-an", "par-mois", "par-semaine", "ne-sait-pas"],
  gestion: ["client", "associe", "salarie", "prestataire", "ne-sait-pas"],
  rdv: ["non", "une-personne", "plusieurs", "ne-sait-pas"],
  paiement: ["non", "prestation", "catalogue", "ne-sait-pas"],
  produits: ["1-10", "11-100", "plus-100"],
  connexion: ["non", "commandes", "dossier", "ne-sait-pas"],
  donnees: ["aucune", "coordonnees", "documents", "sante", "ne-sait-pas"],
  outils: ["google", "microsoft", "caisse", "comptabilite", "papier", "autre"],
  temps: ["devis", "factures", "chantiers", "demandes", "rien", "ne-sait-pas"],
  creation: ["moins-500", "500-1000", "1000-2000", "plus-2000", "ne-sait-pas"],
  parMois: ["0", "10", "40", "plus-40", "ne-sait-pas"],
  futur: ["rien", "reserver", "vendre", "espace", "langue", "ne-sait-pas"],
} as const;
type Choix<C extends keyof typeof CHOIX> = (typeof CHOIX)[C][number];

/** Plusieurs réponses partout où deux peuvent être vraies. Seuls une quantité et un budget n'en ont qu'une. Liste vide : pas de réponse. */
export type Reponses = {
  but: readonly Choix<"but">[];
  existant: readonly Choix<"existant">[];
  frequence: readonly Choix<"frequence">[];
  gestion: readonly Choix<"gestion">[];
  rdv: readonly Choix<"rdv">[];
  paiement: readonly Choix<"paiement">[];
  /** Demandé seulement pour un catalogue ; ignoré sinon. */
  produits?: { nombre: Choix<"produits">; stock: boolean; livraison: boolean };
  connexion: readonly Choix<"connexion">[];
  donnees: readonly Choix<"donnees">[];
  outils: { choix: readonly Choix<"outils">[]; texte: string };
  temps: { choix: readonly Choix<"temps">[]; texte: string };
  budget: { creation: Choix<"creation">; parMois: Choix<"parMois"> };
  futur: { choix: readonly Choix<"futur">[]; texte: string };
  /** Son besoin avec ses mots, quand les questions ne lui vont pas. */
  libre?: string;
};
export const LIBRE_MAX = 4000;
/** Les 13 questions, dans l'ordre. */
export const QUESTIONS = ["but", "existant", "frequence", "gestion", "rdv", "paiement", "produits", "connexion", "donnees", "outils", "temps", "budget", "futur"] as const satisfies readonly Exclude<keyof Reponses, "libre">[];
export type Question = (typeof QUESTIONS)[number];

export const SOLUTIONS = ["VITRINE_FIXE", "VITRINE_MODIFIABLE", "BOUTIQUE", "ESPACE_CLIENT", "OUTIL_SUR_MESURE"] as const;
export type CodeSolution = (typeof SOLUTIONS)[number];
export const OPTIONS = ["OPTION_RDV", "OPTION_PAIEMENT"] as const;
export type CodeOption = (typeof OPTIONS)[number];
export type Code = CodeSolution | CodeOption;

export type Taxe = "TTC" | "HT";
/** Une façon de payer l'outil. Montants en centimes, pour un an ; null : à vérifier. */
export type Cout = { nom: string; premiereAnnee: number | null; suivantes: number | null; taxe: Taxe | null; note: string };
/** Ce que Bertrand facture, en centimes ; null : « À chiffrer ». */
export type Tarif = { nom: string; prix: number | null; aPartirDe: boolean };

type Commun = { nom: string; outils: string; /** Le premier coût est celui retenu pour le total. */ couts: readonly Cout[]; tarifs: readonly Tarif[]; /** Jour du relevé des prix, AAAA-MM-JJ. */ releveLe: string; limites: readonly string[] };
export type Solution = Commun & {
  /** Quatre phrases à lire au client. La cinquième dépend des options : elle est ajoutée par le moteur. */
  explication: readonly [string, string, string, string];
};
export type Option = Commun & { /** Suite de « Vos clients pourront aussi… » */ permet: string };
export type Pack = { nom: string; inclus: readonly string[]; parMois: number | null };
export type Catalogue = {
  solutions: Record<CodeSolution, Solution>;
  options: Record<CodeOption, Option>;
  domaine: Cout & { releveLe: string };
  /** Ce que Bertrand prend en charge après la livraison. Prix par mois. */
  pack: Pack;
  /** Retouches après livraison, en centimes par heure. */
  retouches: number;
};
