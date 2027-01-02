import { describe, expect, it } from "vitest";
import { CATALOGUE } from "@/content/besoins/catalogue";
import { ALERTE, CLARIFIER } from "@/content/besoins/resultat";
import { prixARevoir, recommander, type Projet } from "./moteur";
import type { Reponses } from "./valeurs";

/** Sauf indication contraire : « Non », « Aucune » ou « Presque jamais ». */
const RIEN: Reponses = {
  but: ["contact"], existant: ["rien"], frequence: "presque-jamais", gestion: "prestataire", rdv: "non", paiement: "non", connexion: "non",
  donnees: ["aucune"], outils: { choix: [], texte: "" }, budget: { creation: "plus-2000", parMois: "plus-40" }, futur: { choix: ["rien"], texte: "" },
};
const INCONNU = "ne-sait-pas";
const PARTOUT: Partial<Reponses> = {
  frequence: INCONNU, gestion: INCONNU, rdv: INCONNU, paiement: INCONNU, connexion: INCONNU, donnees: [INCONNU],
  budget: { creation: INCONNU, parMois: INCONNU }, futur: { choix: [INCONNU], texte: "" },
};
const avec = (r: Partial<Reponses>) => recommander({ ...RIEN, ...r }, CATALOGUE);
const codes = (p: Projet | null) => p && [p.solution, ...p.options].join(" + ");

describe("les 10 cas de Bertrand", () => {
  const cas: [string, Partial<Reponses>, string | null, string | null][] = [
    ["1. artisan, contact seulement, prestataire gère", {}, "VITRINE_FIXE", "VITRINE_MODIFIABLE"],
    ["2. restaurant, chaque semaine, géré par lui", { frequence: "par-semaine", gestion: "client" }, "VITRINE_MODIFIABLE", "VITRINE_FIXE"],
    ["3. coiffeuse seule, rendez-vous", { but: ["contact", "rdv"], rdv: "une-personne" }, "VITRINE_FIXE + OPTION_RDV", "VITRINE_MODIFIABLE + OPTION_RDV"],
    ["4. 50 produits, stock et livraison", { paiement: "catalogue", produits: { nombre: "11-100", stock: true, livraison: true } }, "BOUTIQUE", null],
    ["5. 5 produits, ni stock ni livraison", { paiement: "catalogue", produits: { nombre: "1-10", stock: false, livraison: false } }, "BOUTIQUE", "VITRINE_FIXE + OPTION_PAIEMENT"],
    ["6. comptable, dépôt de documents", { connexion: "dossier", donnees: ["documents"] }, "ESPACE_CLIENT", null],
    ["7. catalogue et suivi de dossier", { paiement: "catalogue", connexion: "dossier", produits: { nombre: "1-10", stock: false, livraison: false } }, null, null],
    ["8. informations de santé", { donnees: ["coordonnees", "sante"] }, null, null],
    ["9. chaque semaine, prestataire gère", { frequence: "par-semaine" }, "VITRINE_FIXE", "VITRINE_MODIFIABLE"],
    ["10. « Je ne sais pas » partout", PARTOUT, "VITRINE_FIXE", "VITRINE_MODIFIABLE"],
  ];
  it.each(cas)("%s", (_, reponses, conseille, alternative) => {
    const resultat = avec(reponses);
    expect(codes(resultat.conseille)).toBe(conseille);
    expect(codes(resultat.alternative)).toBe(alternative);
    expect(resultat.statut).toBe(conseille ? "propose" : "a-etudier");
    expect(resultat.motifs).toHaveLength(conseille ? 0 : 1);
  });
  it("10 (suite) : tout ce qui est inconnu est à clarifier", () => {
    expect(avec(PARTOUT).aClarifier).toHaveLength(9);
    expect(avec({}).aClarifier).toEqual([]);
  });
});

describe("règles", () => {
  it("donne toujours le même résultat, sans toucher au catalogue ni aux réponses", () => {
    const avant = structuredClone(CATALOGUE);
    expect(avec({ rdv: "plusieurs" })).toEqual(avec({ rdv: "plusieurs" }));
    expect(CATALOGUE).toEqual(avant);
  });
  it("la santé passe avant tout le reste", () => {
    expect(avec({ donnees: ["sante"], connexion: "dossier", paiement: "catalogue" }).motifs[0]).toContain("santé");
  });
  it("garde une boutique seule dès qu'il y a du stock, une livraison ou plus de 10 produits", () => {
    for (const produits of [{ nombre: "1-10", stock: true, livraison: false }, { nombre: "1-10", stock: false, livraison: true }, { nombre: "11-100", stock: false, livraison: false }] as const)
      expect(avec({ paiement: "catalogue", produits }).alternative).toBeNull();
    const sansReponse = avec({ paiement: "catalogue" });
    expect(sansReponse.alternative).toBeNull();
    expect(sansReponse.aClarifier).toEqual([CLARIFIER.produits]);
  });
  it("relève les contradictions", () => {
    expect(avec({ but: ["acheter", "rdv", "espace"] }).aClarifier).toEqual([CLARIFIER.acheter, CLARIFIER.rdv, CLARIFIER.espace]);
    expect(avec({ connexion: "commandes" }).aClarifier).toEqual([CLARIFIER.commandes]);
    expect(avec({ connexion: "dossier" }).aClarifier).toEqual([CLARIFIER.donnees]);
  });
  it("note le futur sans l'ajouter au prix, sauf ce qui est déjà prévu", () => {
    const plusTard = avec({ rdv: "une-personne", futur: { choix: ["reserver", "vendre", "langue"], texte: " Un blog " } });
    expect(plusTard.aPrevoir).toEqual(["Vente en ligne", "Une autre langue", "Un blog"]);
    expect(plusTard.conseille).toEqual(avec({ rdv: "une-personne" }).conseille);
  });
});

describe("prix", () => {
  it("alerte sur le budget sans changer la solution", () => {
    const serre = avec({ budget: { creation: "moins-500", parMois: "0" } });
    expect(serre.conseille).toMatchObject({ solution: "VITRINE_FIXE", alertes: [ALERTE.budgetCreation] });
    expect(serre.alternative?.alertes).toEqual([ALERTE.budgetMois]);
    // 750 € + 250 € : pile dans la tranche.
    expect(avec({ rdv: "une-personne", budget: { creation: "500-1000", parMois: "10" } }).conseille?.alertes).toEqual([]);
  });
  it("signale les rendez-vous à plusieurs et laisse leur coût à vérifier", () => {
    const { conseille } = avec({ rdv: "plusieurs" });
    expect(conseille?.alertes).toEqual([ALERTE.rdvPlusieurs]);
    expect(conseille?.total.incomplet).toBe(true);
  });
  it("additionne la première année et les suivantes, TTC et HT à part", () => {
    expect(avec({ frequence: "par-mois", gestion: "salarie" }).conseille?.total).toEqual({ TTC: { premiereAnnee: 49_05, suivantes: 95_61 }, HT: { premiereAnnee: 0, suivantes: 0 }, incomplet: false });
    expect(avec({ paiement: "catalogue" }).conseille?.total).toEqual({ TTC: { premiereAnnee: 5_99, suivantes: 9_35 }, HT: { premiereAnnee: 324_00, suivantes: 324_00 }, incomplet: false });
  });
  it("ne compte pas l'adresse de site s'il en a déjà une", () => {
    expect(avec({ existant: ["adresse"] }).conseille?.total.TTC).toEqual({ premiereAnnee: 0, suivantes: 0 });
    expect(avec({ existant: ["site"] }).aClarifier).toEqual([CLARIFIER.adresse]);
  });
  it("suit un prix modifié dans le catalogue", () => {
    const { VITRINE_FIXE } = CATALOGUE.solutions;
    const change = { ...CATALOGUE, solutions: { ...CATALOGUE.solutions, VITRINE_FIXE: { ...VITRINE_FIXE, tarifs: [{ nom: "1 page", prix: 400_00, aPartirDe: false }] } } };
    expect(recommander({ ...RIEN, budget: { creation: "moins-500", parMois: "0" } }, change).conseille?.alertes).toEqual([]);
  });
  it("demande de revoir les prix après 90 jours", () => {
    expect(prixARevoir(CATALOGUE, "2027-04-02")).toEqual([]);
    expect(prixARevoir(CATALOGUE, "2027-04-03")).toHaveLength(7);
  });
});

it("explique chaque projet en cinq phrases, sans mot technique", () => {
  const projets = [{}, { frequence: "par-mois", gestion: "client" }, { paiement: "catalogue" }, { connexion: "dossier" }, { rdv: "une-personne", paiement: "prestation" }] satisfies Partial<Reponses>[];
  for (const reponses of projets) {
    const phrases = avec(reponses).conseille!.explication;
    expect(phrases).toHaveLength(5);
    for (const phrase of phrases) {
      expect(phrase).toMatch(/^[^.]+\.$/);
      expect(phrase).not.toMatch(/base de données|hébergement|\bCMS\b|\bAPI\b|back-?end|WordPress|Shopify|Cloudflare|Stripe/i);
    }
  }
});
