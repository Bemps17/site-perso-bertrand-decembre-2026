import { describe, expect, it } from "vitest";
import { CATALOGUE } from "@/content/besoins/catalogue";
import { recommander } from "./moteur";
import { CODES, appliquer, fiche, lirePrix } from "./prix";
import { lireProposition, propositionDeDepart } from "./proposition";
import { VIDE, cocher, enClair, questionsPosees, sansReponse } from "./saisie";
import { schemaReponses } from "./schema";

describe("réponses", () => {
  it("« Non » et « Je ne sais pas » vont seuls", () => {
    expect(cocher(["une-personne", "plusieurs"], "non", true)).toEqual(["non"]);
    expect(cocher(["non"], "plusieurs", true)).toEqual(["plusieurs"]);
    expect(cocher(["client", "associe"], "client", false)).toEqual(["associe"]);
  });
  it("« Combien de produits » ne se demande que pour un catalogue", () => {
    expect(questionsPosees(VIDE)).toHaveLength(12);
    expect(questionsPosees({ ...VIDE, paiement: ["catalogue"] })).toContain("produits");
  });
  it("se lisent en toutes lettres", () => {
    expect(enClair({ ...VIDE, gestion: ["client", "associe"] }, "gestion")).toBe("Moi, Mon associé");
    expect(enClair({ ...VIDE, outils: { choix: ["papier"], texte: " un cahier " } }, "outils")).toBe("Papier. un cahier");
    expect(sansReponse(VIDE)).toHaveLength(11);
  });
  it("le serveur refuse une réponse inventée, retire un champ en trop et range l'ordre", () => {
    expect(schemaReponses.safeParse({ ...VIDE, but: ["pirate"] }).success).toBe(false);
    expect(schemaReponses.safeParse({ ...VIDE, futur: { choix: [], texte: "x".repeat(1001) } }).success).toBe(false);
    const lu = schemaReponses.parse({ ...VIDE, but: ["rdv", "contact"], statut: "validee" });
    expect(lu.but).toEqual(["contact", "rdv"]);
    expect(lu).not.toHaveProperty("statut");
  });
});

/** Le formulaire des prix, rempli comme à l'écran. */
function formulaire(changements: Record<string, string> = {}): Record<string, string> {
  const champs: Record<string, string> = { retouches: "45", pack: "" };
  const euros = (c: number | null) => (c === null ? "" : String(c / 100).replace(".", ","));
  for (const code of CODES) {
    const f = fiche(CATALOGUE, code);
    champs[`${code}.releve`] = f.releveLe;
    champs[`${code}.outils`] = f.outils ?? "";
    f.tarifs.forEach((t, i) => (champs[`${code}.tarif.${i}`] = euros(t.prix)));
    f.couts.forEach((c, i) => Object.assign(champs, { [`${code}.cout.${i}.premiere`]: euros(c.premiereAnnee), [`${code}.cout.${i}.suivantes`]: euros(c.suivantes), [`${code}.cout.${i}.taxe`]: c.taxe ?? "", [`${code}.cout.${i}.note`]: c.note }));
  }
  return { ...champs, ...changements };
}
const lire = (changements?: Record<string, string>) => lirePrix(CATALOGUE, formulaire(changements), "2027-01-10");

describe("prix modifiables", () => {
  it("enregistrer sans rien changer ne change rien", () => {
    const lu = lire();
    expect("prix" in lu && appliquer(CATALOGUE, lu.prix)).toEqual(CATALOGUE);
  });
  it("un prix changé arrive dans le prochain projet, un champ vide redevient « À chiffrer »", () => {
    const lu = lire({ "VITRINE_FIXE.tarif.0": "1 800,50", "OPTION_RDV.tarif.0": "", "DOMAINE.cout.0.premiere": "7" });
    if (!("prix" in lu)) throw new Error("refusé");
    const projet = recommander({ ...VIDE, rdv: ["une-personne"] }, appliquer(CATALOGUE, lu.prix)).conseille!;
    expect(projet.tarifs[0]?.choix[0]?.prix).toBe(1_800_50);
    expect(projet.tarifs[1]?.choix[0]?.prix).toBeNull();
    expect(projet.total.TTC.premiereAnnee).toBe(7_00);
  });
  it("signale chaque faute", () => {
    expect(lire({ "VITRINE_FIXE.tarif.0": "cher", "VITRINE_MODIFIABLE.cout.0.taxe": "", "BOUTIQUE.releve": "2027-02-30", "ESPACE_CLIENT.releve": "2028-01-01", retouches: "" })).toEqual({
      fautes: ["VITRINE_FIXE.tarif.0", "VITRINE_MODIFIABLE.cout.0.taxe", "BOUTIQUE.releve", "ESPACE_CLIENT.releve", "retouches"],
    });
  });
});

describe("proposition", () => {
  it("garde les étapes, pas l'alternative, et ne devine aucun prix", () => {
    const { projets } = propositionDeDepart(recommander({ ...VIDE, rdv: ["une-personne"] }, CATALOGUE));
    expect(projets.map((p) => p.garde)).toEqual([true, false, false]);
    expect(projets[2]).toMatchObject({ nom: "Pack tranquillité, par mois", prix: null });
    // Deux tarifs possibles, 1 ou 4 pages : c'est à Bertrand de choisir.
    expect(projets[0]?.prix).toBeNull();
  });
  it("à étudier à la main : une ligne vide à écrire", () => {
    expect(propositionDeDepart(recommander({ ...VIDE, donnees: ["sante"] }, CATALOGUE)).projets).toEqual([{ garde: true, nom: "", prix: null, texte: "" }]);
  });
  it("se lit, ou dit ce qui manque", () => {
    expect(lireProposition({ "0.garde": "on", "0.nom": "Site", "0.prix": "1 200", "0.texte": "" }, 1)).toEqual({ proposition: { projets: [{ garde: true, nom: "Site", prix: 1_200_00, texte: "" }] } });
    expect(lireProposition({ "0.garde": "on", "0.nom": "Site", "0.prix": "beaucoup" }, 1)).toEqual({ faute: "prix", champ: "0.prix" });
    expect(lireProposition({ "0.garde": "on", "0.nom": " " }, 1)).toEqual({ faute: "nom", champ: "0.nom" });
    expect(lireProposition({ "0.nom": "Site" }, 1)).toEqual({ faute: "vide" });
  });
});
