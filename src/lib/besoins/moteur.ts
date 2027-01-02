import { ACCES, A_ETUDIER, ALERTE, ALTERNATIVE, AVEC_OPTIONS, CLARIFIER, POURQUOI, PREVOIR, SANS_OPTION, type Motif } from "@/content/besoins/resultat";
import { QUESTION, REPONSE } from "@/content/besoins/questions";
import { outilSeul, questionsPosees, sansReponsesCachees, seulementLibre } from "./saisie";
import type { Catalogue, Code, CodeOption, CodeSolution, Cout, Pack, Reponses, Tarif } from "./valeurs";

/** À augmenter à chaque changement d'une règle : le numéro est gardé avec chaque résultat. */
export const VERSION_REGLES = 4;

export type Montants = { premiereAnnee: number; suivantes: number };
export type Projet = {
  solution: CodeSolution;
  options: readonly CodeOption[];
  nom: string;
  pourquoi: readonly string[];
  outils: readonly string[];
  /** Qui peut faire quoi. Vide quand personne d'autre que Bertrand n'y touche. */
  acces: readonly string[];
  /** Ce que le client paie aux outils. Plusieurs coûts pour un même code : au choix. */
  couts: readonly { code: Code | "DOMAINE"; choix: readonly Cout[] }[];
  /** Somme des premiers choix, sans jamais mélanger TTC et HT. `incomplet` : un coût reste à vérifier. */
  total: { TTC: Montants; HT: Montants; incomplet: boolean };
  tarifs: readonly { code: Code; nom: string; choix: readonly Tarif[] }[];
  /** Prix par heure, en centimes. */
  retouches: number;
  limites: readonly string[];
  explication: readonly string[];
  alertes: readonly string[];
};
export type Resultat = {
  regles: number;
  statut: "propose" | "a-etudier";
  motifs: readonly string[];
  conseille: Projet | null;
  alternative: Projet | null;
  /** Dans l'ordre de réalisation. Le projet conseillé en fait toujours partie. */
  etapes: readonly Projet[];
  aClarifier: readonly string[];
  aPrevoir: readonly string[];
  /** En plus du projet, au choix. Absent des résultats d'avant la version 4. */
  pack?: Pack | null;
};

const INCONNU = "ne-sait-pas";
/** Pas de réponse compte comme « Je ne sais pas ». */
const inconnu = (liste: readonly string[]) => liste.length === 0 || liste.includes(INCONNU);
/** La réponse la plus fréquente l'emporte : des textes fixes, mais des photos chaque mois, c'est un contenu qui change. */
const souvent = (r: Reponses) => r.frequence.includes("par-mois") || r.frequence.includes("par-semaine");
const equipe = (r: Reponses) => (["client", "associe", "salarie"] as const).filter((p) => r.gestion.includes(p));
/** Au moins deux personnes, dont une de l'entreprise : il faut un accès pour chacune. */
const aPlusieurs = (r: Reponses) => equipe(r).length > 0 && equipe(r).length + (r.gestion.includes("prestataire") ? 1 : 0) > 1;
const avecRdv = (r: Reponses) => r.rdv.includes("une-personne") || r.rdv.includes("plusieurs");

type Choisi = { solution: CodeSolution; pourquoi: string[] };
function choisirVitrine(r: Reponses): Choisi {
  const rare = r.frequence.length === 1 && r.frequence[0] === "presque-jamais";
  const pourquoi = [...(souvent(r) && equipe(r).length > 0 ? [POURQUOI.modifie] : []), ...(aPlusieurs(r) && !rare ? [POURQUOI.plusieurs] : [])];
  if (pourquoi.length > 0) return { solution: "VITRINE_MODIFIABLE", pourquoi };
  if (souvent(r)) return { solution: "VITRINE_FIXE", pourquoi: [inconnu(r.gestion) ? POURQUOI.gestionInconnue : POURQUOI.prestataire] };
  return { solution: "VITRINE_FIXE", pourquoi: [inconnu(r.frequence) ? POURQUOI.frequenceInconnue : POURQUOI.peu] };
}

/** Les règles, dans l'ordre : la première qui correspond l'emporte. */
function choisir(r: Reponses): { motif: Motif } | Choisi {
  if (r.donnees.includes("sante")) return { motif: "sante" };
  if (seulementLibre(r)) return { motif: "libre" };
  if (outilSeul(r)) return { solution: "OUTIL_SUR_MESURE", pourquoi: [POURQUOI.outil] };
  if (r.connexion.includes("dossier") && r.paiement.includes("catalogue")) return { motif: "deux-projets" };
  if (r.connexion.includes("dossier")) return { solution: "ESPACE_CLIENT", pourquoi: [POURQUOI.dossier] };
  if (r.paiement.includes("catalogue")) return { solution: "BOUTIQUE", pourquoi: [POURQUOI.catalogue, ...(r.connexion.includes("commandes") ? [POURQUOI.commandes] : [])] };
  return choisirVitrine(r);
}

function choisirOptions(r: Reponses): CodeOption[] {
  return [...(avecRdv(r) ? (["OPTION_RDV"] as const) : []), ...(r.paiement.includes("prestation") ? (["OPTION_PAIEMENT"] as const) : [])];
}

function choisirAlternative(r: Reponses, solution: CodeSolution, options: readonly CodeOption[]): { solution: CodeSolution; options: readonly CodeOption[] } | null {
  if (solution === "VITRINE_FIXE") return { solution: "VITRINE_MODIFIABLE", options };
  if (solution === "VITRINE_MODIFIABLE") return { solution: "VITRINE_FIXE", options };
  if (solution === "BOUTIQUE" && r.produits?.nombre === "1-10" && !r.produits.stock && !r.produits.livraison) return { solution: "VITRINE_FIXE", options: [...new Set([...options, "OPTION_PAIEMENT" as const])] };
  return null;
}

/** Le haut de chaque tranche, en centimes. Sans plafond, le budget ne bloque jamais. */
const PLAFOND_CREATION: Partial<Record<Reponses["budget"]["creation"], number>> = { "moins-500": 500_00, "500-1000": 1_000_00, "1000-2000": 2_000_00 };
const PLAFOND_MOIS: Partial<Record<Reponses["budget"]["parMois"], number>> = { "0": 0, "10": 10_00, "40": 40_00 };

/** Le moins cher de ce qui a un prix ; null si rien n'en a. */
const moinsCher = (tarifs: readonly Tarif[]) => tarifs.reduce<number | null>((min, { prix }) => (prix === null ? min : Math.min(min ?? prix, prix)), null);

function composer(r: Reponses, catalogue: Catalogue, solution: CodeSolution, options: readonly CodeOption[], pourquoi: readonly string[], avant: readonly Projet[] = []): Projet {
  const base = catalogue.solutions[solution];
  const ajouts = options.map((code) => ({ code, ...catalogue.options[code] }));
  const coutsOption = ({ code, couts }: (typeof ajouts)[number]) => (code === "OPTION_RDV" ? couts.slice(r.rdv.includes("plusieurs") ? 1 : 0).slice(0, 1) : couts);

  const outils = [{ code: solution, choix: base.couts }, ...ajouts.map((o) => ({ code: o.code, choix: coutsOption(o) }))];
  const couts: Projet["couts"] = [...outils, ...(r.existant.includes("adresse") || avant.length > 0 || outilSeul(r) ? [] : [{ code: "DOMAINE" as const, choix: [catalogue.domaine] }])];

  const total = { TTC: { premiereAnnee: 0, suivantes: 0 }, HT: { premiereAnnee: 0, suivantes: 0 }, incomplet: false };
  for (const { choix } of couts) {
    const retenu = choix[0];
    if (!retenu || retenu.premiereAnnee === null || retenu.suivantes === null || (retenu.taxe === null && retenu.premiereAnnee + retenu.suivantes > 0)) {
      total.incomplet = true;
      continue;
    }
    if (retenu.taxe === null) continue;
    total[retenu.taxe].premiereAnnee += retenu.premiereAnnee;
    total[retenu.taxe].suivantes += retenu.suivantes;
  }

  const tarifs: Projet["tarifs"] = [{ code: solution, nom: base.nom, choix: base.tarifs }, ...ajouts.map((o) => ({ code: o.code, nom: o.nom, choix: o.tarifs }))];
  // Un tarif « À chiffrer » compte pour zéro : ce que l'on connaît déjà peut suffire à dépasser le budget.
  // Les étapes d'avant comptent aussi : c'est le même budget.
  const creation = [...avant.flatMap((p) => p.tarifs), ...tarifs].reduce((somme, t) => somme + (moinsCher(t.choix) ?? 0), 0);
  // Le nom de domaine se paie une fois par an : il ne compte pas dans le budget par mois.
  const parAn = outils.reduce((somme, { choix }) => somme + Math.max(choix[0]?.premiereAnnee ?? 0, choix[0]?.suivantes ?? 0), 0);

  return {
    solution,
    options,
    nom: [base.nom, ...ajouts.map((o) => o.nom)].join(" + "),
    pourquoi: [...pourquoi, ...(options.includes("OPTION_RDV") ? [POURQUOI.rdv] : []), ...(options.includes("OPTION_PAIEMENT") && r.paiement.includes("prestation") ? [POURQUOI.paiement] : [])],
    outils: [base.outils, ...ajouts.map((o) => o.outils)],
    acces: solution === "VITRINE_FIXE" || solution === "OUTIL_SUR_MESURE" ? [] : [ACCES.prestataire, ...equipe(r).map((p) => ACCES[p]), ...(solution === "ESPACE_CLIENT" ? [ACCES.clients] : [])],
    couts,
    total,
    tarifs,
    retouches: catalogue.retouches,
    limites: [...base.limites, ...ajouts.flatMap((o) => o.limites)],
    explication: [...base.explication, ajouts.length > 0 ? AVEC_OPTIONS(ajouts.map((o) => o.permet)) : SANS_OPTION],
    alertes: [
      ...(options.includes("OPTION_RDV") && r.rdv.includes("plusieurs") ? [ALERTE.rdvPlusieurs] : []),
      ...((PLAFOND_CREATION[r.budget.creation] ?? Infinity) < creation ? [ALERTE.budgetCreation] : []),
      ...((PLAFOND_MOIS[r.budget.parMois] ?? Infinity) * 12 < parAn ? [ALERTE.budgetMois] : []),
    ],
  };
}

function clarifier(r: Reponses): string[] {
  const inconnues = (["frequence", "gestion", "rdv", "paiement", "connexion"] as const).filter((q) => questionsPosees(r).includes(q) && inconnu(r[q])).map((q) => QUESTION[q]);
  if (inconnu(r.donnees)) inconnues.push(QUESTION.donnees);
  // Un texte écrit vaut une réponse, même si « Je ne sais pas » est coché.
  for (const q of ["temps", "futur"] as const) if (inconnu(r[q].choix) && !r[q].texte.trim()) inconnues.push(QUESTION[q]);
  const contradictoires = (["rdv", "paiement", "connexion"] as const).filter((q) => r[q].includes("non") && r[q].length > 1).map((q) => QUESTION[q]);
  const refuse = (liste: readonly string[]) => liste.length === 1 && liste[0] === "non";
  return [
    ...(r.libre?.trim() ? [CLARIFIER.libre] : []),
    ...inconnues.map(CLARIFIER.neSaitPas),
    ...contradictoires.map(CLARIFIER.ouiEtNon),
    ...(r.budget.creation === INCONNU ? [CLARIFIER.budgetCreation] : []),
    ...(r.budget.parMois === INCONNU ? [CLARIFIER.budgetMois] : []),
    ...(r.but.includes("acheter") && refuse(r.paiement) ? [CLARIFIER.acheter] : []),
    ...(r.but.includes("rdv") && refuse(r.rdv) ? [CLARIFIER.rdv] : []),
    ...(r.but.includes("espace") && refuse(r.connexion) ? [CLARIFIER.espace] : []),
    ...(r.connexion.includes("commandes") && !r.paiement.includes("catalogue") ? [CLARIFIER.commandes] : []),
    ...(r.connexion.includes("dossier") && r.donnees.includes("aucune") ? [CLARIFIER.donnees] : []),
    ...(r.donnees.includes("documents") && !outilSeul(r) && inconnu(r.connexion) ? [CLARIFIER.envoiDocuments] : []),
    ...(r.paiement.includes("catalogue") && !r.produits ? [CLARIFIER.produits] : []),
    ...(r.existant.includes("site") && !r.existant.includes("adresse") ? [CLARIFIER.adresse] : []),
    ...(r.existant.includes("site") && r.connexion.includes("dossier") ? [CLARIFIER.siteActuel] : []),
    ...(r.temps.choix.includes("factures") ? [CLARIFIER.logiciel] : []),
  ];
}

/** Ce qu'il cite pour plus tard, sans ce qui est déjà dans le projet. */
function prevoir(r: Reponses): string[] {
  const dejaLa = { reserver: avecRdv(r), vendre: r.paiement.includes("catalogue"), espace: r.connexion.includes("dossier"), langue: false };
  const cites = (Object.keys(PREVOIR) as (keyof typeof PREVOIR)[]).filter((f) => r.futur.choix.includes(f) && !dejaLa[f]).map((f) => PREVOIR[f]);
  const texte = r.futur.texte.trim();
  return texte ? [...cites, texte] : cites;
}

/** Mêmes réponses et même catalogue : toujours le même résultat. Ni date, ni hasard, ni base de données ici. */
export function recommander(reponses: Reponses, catalogue: Catalogue): Resultat {
  const r = sansReponsesCachees(reponses);
  const commun = { regles: VERSION_REGLES, aClarifier: clarifier(r), aPrevoir: prevoir(r), pack: catalogue.pack };
  const choix = choisir(r);
  if ("motif" in choix) return { ...commun, pack: null, statut: "a-etudier", motifs: [A_ETUDIER[choix.motif]], conseille: null, alternative: null, etapes: [] };

  const options = choisirOptions(r);
  // Un espace privé ne fait pas connaître l'entreprise : le site public passe d'abord, avec ses options.
  const vitrine = choisirVitrine(r);
  const avant = choix.solution === "ESPACE_CLIENT" ? [composer(r, catalogue, vitrine.solution, options, [POURQUOI.etapeVitrine, ...vitrine.pourquoi])] : [];
  const conseille = composer(r, catalogue, choix.solution, avant.length > 0 ? [] : options, choix.pourquoi, avant);
  const autreTache = r.temps.texte.trim();
  const taches = [...r.temps.choix.filter((t) => t !== "rien" && t !== INCONNU).map((t) => REPONSE.temps[t].toLowerCase()), ...(autreTache ? [autreTache] : [])];
  const debut = [...avant, conseille];
  const pourquoiOutil = [...(r.but.includes("outil") ? [POURQUOI.outil] : []), ...(taches.length > 0 ? [POURQUOI.temps(taches)] : [])];
  if (choix.solution === "OUTIL_SUR_MESURE") {
    const outil = composer(r, catalogue, choix.solution, [], pourquoiOutil);
    return { ...commun, statut: "propose", motifs: [], conseille: outil, etapes: [outil], alternative: null };
  }
  const etapes = pourquoiOutil.length > 0 ? [...debut, composer(r, catalogue, "OUTIL_SUR_MESURE", [], pourquoiOutil, debut)] : debut;
  const autre = choisirAlternative(r, choix.solution, options);
  const alternative = autre && choix.solution in ALTERNATIVE ? composer(r, catalogue, autre.solution, autre.options, [ALTERNATIVE[choix.solution as keyof typeof ALTERNATIVE]]) : null;
  const perdLaMain = choix.solution === "VITRINE_MODIFIABLE" && equipe(r).length > 0;
  return {
    ...commun,
    statut: "propose",
    motifs: [],
    conseille,
    etapes,
    alternative: alternative && perdLaMain ? { ...alternative, alertes: [ALERTE.perdLaMain, ...alternative.alertes] } : alternative,
  };
}

const JOURS_AVANT_RELECTURE = 90;
/** Dates : AAAA-MM-JJ. */
export const tropVieux = (le: string, aujourdhui: string) => Date.parse(aujourdhui) - Date.parse(le) > JOURS_AVANT_RELECTURE * 86_400_000;
/** Les prix d'outils relevés il y a plus de 90 jours. `aujourdhui` : AAAA-MM-JJ. */
export function prixARevoir(catalogue: Catalogue, aujourdhui: string): (Code | "DOMAINE")[] {
  const dates: [Code | "DOMAINE", string][] = [
    ...(Object.entries({ ...catalogue.solutions, ...catalogue.options }) as [Code, { releveLe: string }][]).map(([code, { releveLe }]): [Code, string] => [code, releveLe]),
    ["DOMAINE", catalogue.domaine.releveLe],
  ];
  return dates.filter(([, le]) => tropVieux(le, aujourdhui)).map(([code]) => code);
}
