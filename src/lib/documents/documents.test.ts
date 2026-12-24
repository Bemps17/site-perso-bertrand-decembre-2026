import { describe, expect, it, vi } from "vitest";
import { PRESTATIONS, prestationsPour } from "@/content/admin/documents";
import { FONCTIONS } from "@/lib/contact/valeurs";
import type { Document } from "./documents";
import { centimes, depassee, euros, limite, manques, mentions, montantLigne, numeroter, schemaContenu, siretValide, totaux, type Contenu, type Entreprise } from "./regles";

vi.mock("server-only", () => ({}));

const contenu: Contenu = {
  titre: "Site de l’Atelier Exemple",
  lignes: [
    { nom: "Site de 4 pages", detail: "", quantite: 1, prix: 120_000 },
    { nom: "Maintenance, l’heure", detail: "", quantite: 1.5, prix: 4_500 },
  ],
  remise: { sorte: "euros", valeur: 0 }, acompte: 30, jours: 30, delai: "", realiseLe: "2026-12-24", commande: "", notes: "", deductions: [],
};
const moi: Entreprise = { nom: "Dominique Modèle", siret: "12345678200002", enCours: false, adresse: "1 rue de l’Exemple", codePostal: "17000", ville: "La Rochelle", email: "contact@exemple.fr", telephone: "", iban: "", bic: "", autresMentions: "" };
const lui = { nom: "Atelier Exemple", interlocuteur: "", adresse: "2 quai Modèle", codePostal: "17000", ville: "La Rochelle", siret: "", email: "" };

describe("montants", () => {
  it("compte en centimes, sans perdre un arrondi", () => {
    expect(montantLigne({ quantite: 1.5, prix: 4_500 })).toBe(6_750);
    expect(montantLigne({ quantite: 0.07, prix: 1_050 })).toBe(74);
    expect(totaux(contenu)).toMatchObject({ sousTotal: 126_750, total: 126_750, net: 126_750, acompte: 38_025 });
  });
  it("applique une remise en pourcentage ou en euros, sans passer sous zéro", () => {
    expect(totaux({ ...contenu, remise: { sorte: "pourcent", valeur: 10 } }).total).toBe(114_075);
    expect(totaux({ ...contenu, remise: { sorte: "euros", valeur: 999_999 } }).total).toBe(0);
  });
  it("retire les acomptes déjà facturés du solde", () => {
    expect(totaux({ ...contenu, deductions: [{ numero: "F-2026-001", montant: 38_025 }] })).toMatchObject({ total: 126_750, deduit: 38_025, net: 88_725 });
  });
  it("lit et écrit les euros", () => {
    expect(["1 234,5", "750 €", "12.34", "0"].map(centimes)).toEqual([123_450, 75_000, 1_234, 0]);
    expect(["", "abc", "-5", "1,234"].map(centimes)).toEqual([null, null, null, null]);
    expect(euros(123_450).replace(/\s/g, " ")).toBe("1 234,50 €");
    expect(euros(75_000, false).replace(/\s/g, " ")).toBe("750 €");
  });
});

describe("contrôles", () => {
  it("reconnaît un SIRET bien écrit", () => {
    expect(siretValide(moi.siret)).toBe(true);
    expect(siretValide("12345678200003")).toBe(false);
    expect(siretValide("123")).toBe(false);
  });
  it("dit ce qui manque avant de finaliser", () => {
    expect(manques("facture", "tout", contenu, moi, lui)).toEqual([]);
    expect(manques("devis", "tout", { ...contenu, titre: "", lignes: [] }, { ...moi, siret: "", email: "" }, lui)).toEqual(["titre", "lignes", "siret", "contact"]);
    expect(manques("devis", "tout", contenu, { ...moi, siret: "", enCours: true }, { ...lui, adresse: "" })).toEqual([]);
    expect(manques("facture", "tout", { ...contenu, realiseLe: "" }, moi, { ...lui, adresse: "" })).toEqual(["realiseLe", "client-adresse"]);
    expect(manques("facture", "acompte", { ...contenu, realiseLe: "" }, moi, lui)).toEqual([]);
  });
  it("refuse une saisie abîmée, et ne laisse pas entrer d'acompte déduit", () => {
    const { deductions, ...saisie } = contenu;
    expect(schemaContenu.safeParse({ ...saisie, deductions: [{ numero: "F-1", montant: 1 }] }).data).not.toHaveProperty("deductions");
    expect(deductions).toEqual([]);
    for (const quantite of [0, -1, 1.234, null]) expect(schemaContenu.safeParse({ ...saisie, lignes: [{ ...contenu.lignes[0], quantite }] }).success).toBe(false);
    expect(schemaContenu.safeParse({ ...saisie, remise: { sorte: "pourcent", valeur: 101 } }).success).toBe(false);
  });
  it("met les mentions de paiement sur les factures seulement", () => {
    expect(mentions("facture", moi).join(" ")).toMatch(/293 B.*prestation de services.*escompte.*10 points.*40 €/);
    expect(mentions("devis", moi)).toEqual(["TVA non applicable, art. 293 B du CGI."]);
  });
});

describe("dates et numéros", () => {
  it("numérote par année", () => expect([numeroter("devis", "2026", 7), numeroter("facture", "2027", 1234)]).toEqual(["D-2026-007", "F-2027-1234"]));
  it("ne déclare un retard que le lendemain du dernier jour", () => {
    const fin = limite(new Date("2026-12-24T22:30:00Z"), 30);
    expect(fin.toISOString().slice(0, 10)).toBe("2027-01-23");
    expect(depassee(fin, new Date("2027-01-23T22:00:00Z"))).toBe(false);
    expect(depassee(fin, new Date("2027-01-23T23:30:00Z"))).toBe(true);
  });
});

describe("facturer un devis", async () => {
  const { resteAFacturer, soldeQuiBloque } = await import("./documents");
  const doc = (plus: Partial<Document>): Document => ({
    signe: false,
    id: 1, client: 1, nomClient: "", sorte: "devis", part: "tout", etat: "accepte", numero: "D-2026-001", source: null, contenu, fige: null, net: 126_750, emisLe: null, limiteLe: null, payeLe: null, moyen: null, ...plus,
  });
  const acompte = doc({ id: 2, sorte: "facture", part: "acompte", etat: "paye", numero: "F-2026-001", source: 1, net: 38_025 });
  const solde = doc({ id: 3, sorte: "facture", part: "solde", etat: "emis", numero: "F-2026-002", source: 1, contenu: { ...contenu, deductions: [{ numero: "F-2026-001", montant: 38_025 }] } });

  it("propose l'acompte, puis le solde, puis plus rien", () => {
    expect(resteAFacturer(doc({}), [])).toMatchObject({ acompte: 38_025, reste: 126_750, fini: false });
    expect(resteAFacturer(doc({}), [acompte])).toMatchObject({ acompte: 0, reste: 88_725, fini: false });
    expect(resteAFacturer(doc({}), [acompte, solde])).toMatchObject({ fini: true });
  });
  it("oublie une facture annulée", () => expect(resteAFacturer(doc({}), [{ ...acompte, etat: "annule" }])).toMatchObject({ acompte: 38_025, reste: 126_750 }));
  it("garde un acompte tant que le solde en tient compte", () => {
    expect(soldeQuiBloque(acompte, [acompte, solde])?.id).toBe(3);
    expect(soldeQuiBloque(acompte, [acompte, { ...solde, etat: "annule" }])).toBeUndefined();
  });
});

describe("devis préparé d'après une demande", () => {
  const noms = (...a: Parameters<typeof prestationsPour>) => prestationsPour(...a).map((p) => p.nom);
  it("coche ce que le client a demandé", () => {
    expect(noms("site", { taille: "plusieurs", fonctions: ["blog", "google"] }, PRESTATIONS)).toEqual(["Site de 4 pages", "Blog", "Référencement local"]);
    expect(noms("appli", { fonctions: ["clients", "heures", "installable"] }, PRESTATIONS)).toEqual(["Suivi des clients (mini-CRM)"]);
    expect(noms("identite", { fonctions: ["logo", "charte", "enseigne"] }, PRESTATIONS)).toEqual(["Logo et charte graphique", "Projet d’enseigne"]);
    expect(noms("identite", { fonctions: ["logo", "imprimes"] }, PRESTATIONS)).toEqual(["Logo", "Carte, flyer ou affiche"]);
    expect(noms("identite", { fonctions: ["charte"] }, PRESTATIONS)).toEqual([]);
    expect(noms("autre", {}, PRESTATIONS)).toEqual([]);
  });
  it("ignore une prestation retirée des prix", () => {
    expect(noms("refonte", { fonctions: ["blog"] }, PRESTATIONS.filter((p) => p.nom !== "Blog"))).toEqual(["Refonte de votre site"]);
  });
  it("connaît toutes les prestations qu'il coche", () => {
    const tout = { taille: "plusieurs", fonctions: [...FONCTIONS] } as const;
    for (const type of ["site", "refonte"] as const) expect(noms(type, { ...tout, fonctions: [...FONCTIONS] }, PRESTATIONS)).toHaveLength(12);
  });
});
