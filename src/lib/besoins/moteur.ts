import { A_ETUDIER, ALERTE, ALTERNATIVE, AVEC_OPTIONS, CLARIFIER, POURQUOI, PREVOIR, SANS_OPTION, type Motif } from "@/content/besoins/resultat";
import { QUESTION } from "@/content/besoins/questions";
import type { Catalogue, Code, CodeOption, CodeSolution, Cout, Reponses, Tarif } from "./valeurs";

/** À augmenter à chaque changement d'une règle : le numéro est gardé avec chaque résultat. */
export const VERSION_REGLES = 1;

export type Montants = { premiereAnnee: number; suivantes: number };
export type Projet = {
  solution: CodeSolution;
  options: readonly CodeOption[];
  nom: string;
  pourquoi: readonly string[];
  outils: readonly string[];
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
  aClarifier: readonly string[];
  aPrevoir: readonly string[];
};

const INCONNU = "ne-sait-pas";
const souvent = (r: Reponses) => r.frequence === "par-mois" || r.frequence === "par-semaine";

/** Les règles, dans l'ordre : la première qui correspond l'emporte. */
function choisir(r: Reponses): { motif: Motif } | { solution: CodeSolution; pourquoi: string[] } {
  if (r.donnees.includes("sante")) return { motif: "sante" };
  if (r.connexion === "dossier" && r.paiement === "catalogue") return { motif: "deux-projets" };
  if (r.connexion === "dossier") return { solution: "ESPACE_CLIENT", pourquoi: [POURQUOI.dossier] };
  if (r.paiement === "catalogue") return { solution: "BOUTIQUE", pourquoi: [POURQUOI.catalogue, ...(r.connexion === "commandes" ? [POURQUOI.commandes] : [])] };
  if (souvent(r) && (r.gestion === "client" || r.gestion === "salarie")) return { solution: "VITRINE_MODIFIABLE", pourquoi: [POURQUOI.modifie] };
  if (souvent(r)) return { solution: "VITRINE_FIXE", pourquoi: [r.gestion === "prestataire" ? POURQUOI.prestataire : POURQUOI.gestionInconnue] };
  return { solution: "VITRINE_FIXE", pourquoi: [r.frequence === INCONNU ? POURQUOI.frequenceInconnue : POURQUOI.peu] };
}

function choisirOptions(r: Reponses): CodeOption[] {
  return [...(r.rdv === "une-personne" || r.rdv === "plusieurs" ? (["OPTION_RDV"] as const) : []), ...(r.paiement === "prestation" ? (["OPTION_PAIEMENT"] as const) : [])];
}

function choisirAlternative(r: Reponses, solution: CodeSolution, options: readonly CodeOption[]): { solution: CodeSolution; options: readonly CodeOption[] } | null {
  if (solution === "VITRINE_FIXE") return { solution: "VITRINE_MODIFIABLE", options };
  if (solution === "VITRINE_MODIFIABLE") return { solution: "VITRINE_FIXE", options };
  if (solution === "BOUTIQUE" && r.produits?.nombre === "1-10" && !r.produits.stock && !r.produits.livraison) return { solution: "VITRINE_FIXE", options: [...options, "OPTION_PAIEMENT"] };
  return null;
}

/** Le haut de chaque tranche, en centimes. Sans plafond, le budget ne bloque jamais. */
const PLAFOND_CREATION: Partial<Record<Reponses["budget"]["creation"], number>> = { "moins-500": 500_00, "500-1000": 1_000_00, "1000-2000": 2_000_00 };
const PLAFOND_MOIS: Partial<Record<Reponses["budget"]["parMois"], number>> = { "0": 0, "10": 10_00, "40": 40_00 };

/** Le moins cher de ce qui a un prix ; null si rien n'en a. */
const moinsCher = (tarifs: readonly Tarif[]) => tarifs.reduce<number | null>((min, { prix }) => (prix === null ? min : Math.min(min ?? prix, prix)), null);

function composer(r: Reponses, catalogue: Catalogue, solution: CodeSolution, options: readonly CodeOption[], pourquoi: readonly string[]): Projet {
  const base = catalogue.solutions[solution];
  const ajouts = options.map((code) => ({ code, ...catalogue.options[code] }));
  const coutsOption = ({ code, couts }: (typeof ajouts)[number]) => (code === "OPTION_RDV" ? couts.slice(r.rdv === "plusieurs" ? 1 : 0).slice(0, 1) : couts);

  const outils = [{ code: solution, choix: base.couts }, ...ajouts.map((o) => ({ code: o.code, choix: coutsOption(o) }))];
  const couts: Projet["couts"] = [...outils, ...(r.existant.includes("adresse") ? [] : [{ code: "DOMAINE" as const, choix: [catalogue.domaine] }])];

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
  const creation = tarifs.reduce((somme, t) => somme + (moinsCher(t.choix) ?? 0), 0);
  // Le nom de domaine se paie une fois par an : il ne compte pas dans le budget par mois.
  const parAn = outils.reduce((somme, { choix }) => somme + Math.max(choix[0]?.premiereAnnee ?? 0, choix[0]?.suivantes ?? 0), 0);

  return {
    solution,
    options,
    nom: [base.nom, ...ajouts.map((o) => o.nom)].join(" + "),
    pourquoi: [...pourquoi, ...(options.includes("OPTION_RDV") ? [POURQUOI.rdv] : []), ...(r.paiement === "prestation" ? [POURQUOI.paiement] : [])],
    outils: [base.outils, ...ajouts.map((o) => o.outils)],
    couts,
    total,
    tarifs,
    retouches: catalogue.retouches,
    limites: [...base.limites, ...ajouts.flatMap((o) => o.limites)],
    explication: [...base.explication, ajouts.length > 0 ? AVEC_OPTIONS(ajouts.map((o) => o.permet)) : SANS_OPTION],
    alertes: [
      ...(r.rdv === "plusieurs" ? [ALERTE.rdvPlusieurs] : []),
      ...((PLAFOND_CREATION[r.budget.creation] ?? Infinity) < creation ? [ALERTE.budgetCreation] : []),
      ...((PLAFOND_MOIS[r.budget.parMois] ?? Infinity) * 12 < parAn ? [ALERTE.budgetMois] : []),
    ],
  };
}

function clarifier(r: Reponses): string[] {
  const inconnues = (["frequence", "gestion", "rdv", "paiement", "connexion"] as const).filter((q) => r[q] === INCONNU).map((q) => QUESTION[q]);
  if (r.donnees.includes(INCONNU)) inconnues.push(QUESTION.donnees);
  if (r.futur.choix.includes(INCONNU)) inconnues.push(QUESTION.futur);
  return [
    ...inconnues.map(CLARIFIER.neSaitPas),
    ...(r.budget.creation === INCONNU ? [CLARIFIER.budgetCreation] : []),
    ...(r.budget.parMois === INCONNU ? [CLARIFIER.budgetMois] : []),
    ...(r.but.includes("acheter") && r.paiement === "non" ? [CLARIFIER.acheter] : []),
    ...(r.but.includes("rdv") && r.rdv === "non" ? [CLARIFIER.rdv] : []),
    ...(r.but.includes("espace") && r.connexion === "non" ? [CLARIFIER.espace] : []),
    ...(r.connexion === "commandes" && r.paiement !== "catalogue" ? [CLARIFIER.commandes] : []),
    ...(r.connexion === "dossier" && r.donnees.includes("aucune") ? [CLARIFIER.donnees] : []),
    ...(r.paiement === "catalogue" && !r.produits ? [CLARIFIER.produits] : []),
    ...(r.existant.includes("site") && !r.existant.includes("adresse") ? [CLARIFIER.adresse] : []),
  ];
}

/** Ce qu'il cite pour plus tard, sans ce qui est déjà dans le projet. */
function prevoir(r: Reponses): string[] {
  const dejaLa = { reserver: r.rdv === "une-personne" || r.rdv === "plusieurs", vendre: r.paiement === "catalogue", espace: r.connexion === "dossier", langue: false };
  const cites = (Object.keys(PREVOIR) as (keyof typeof PREVOIR)[]).filter((f) => r.futur.choix.includes(f) && !dejaLa[f]).map((f) => PREVOIR[f]);
  const texte = r.futur.texte.trim();
  return texte ? [...cites, texte] : cites;
}

/** Mêmes réponses et même catalogue : toujours le même résultat. Ni date, ni hasard, ni base de données ici. */
export function recommander(r: Reponses, catalogue: Catalogue): Resultat {
  const commun = { regles: VERSION_REGLES, aClarifier: clarifier(r), aPrevoir: prevoir(r) };
  const choix = choisir(r);
  if ("motif" in choix) return { ...commun, statut: "a-etudier", motifs: [A_ETUDIER[choix.motif]], conseille: null, alternative: null };

  const options = choisirOptions(r);
  const autre = choisirAlternative(r, choix.solution, options);
  return {
    ...commun,
    statut: "propose",
    motifs: [],
    conseille: composer(r, catalogue, choix.solution, options, choix.pourquoi),
    alternative: autre && choix.solution !== "ESPACE_CLIENT" ? composer(r, catalogue, autre.solution, autre.options, [ALTERNATIVE[choix.solution]]) : null,
  };
}

const JOURS_AVANT_RELECTURE = 90;
/** Les prix d'outils relevés il y a plus de 90 jours. `aujourdhui` : AAAA-MM-JJ. */
export function prixARevoir(catalogue: Catalogue, aujourdhui: string): (Code | "DOMAINE")[] {
  const dates: [Code | "DOMAINE", string][] = [
    ...(Object.entries({ ...catalogue.solutions, ...catalogue.options }) as [Code, { releveLe: string }][]).map(([code, { releveLe }]): [Code, string] => [code, releveLe]),
    ["DOMAINE", catalogue.domaine.releveLe],
  ];
  return dates.filter(([, le]) => Date.parse(aujourdhui) - Date.parse(le) > JOURS_AVANT_RELECTURE * 86_400_000).map(([code]) => code);
}
