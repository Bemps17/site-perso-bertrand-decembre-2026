import { describe, expect, it, vi } from "vitest";
import { chercherEntreprises } from "./annuaire";
import { decoder, ecrireCsv, lignesDuFichier, lireCsv } from "./fichier";
import { echeanceDans, echeanceLisible, etapeApres, lireFiche, metierDepuisNaf } from "./regles";

describe("échéances", () => {
  // 23 h 30 à Paris : encore le 24, alors que « demain » est déjà le 25.
  const soir = new Date("2026-12-24T22:30:00Z");
  it("compte en jours de Paris", () => {
    expect(echeanceDans("aujourd-hui", soir)).toBe("2026-12-24T12:00:00.000Z");
    expect(echeanceDans("semaine", soir)).toBe("2026-12-31T12:00:00.000Z");
    expect(echeanceDans("demain", new Date("2026-12-24T23:30:00Z"))).toBe("2026-12-26T12:00:00.000Z");
  });
  it("se lit en mots", () => {
    const lire = (jour: string) => echeanceLisible(new Date(`${jour}T12:00:00Z`), soir);
    expect(lire("2026-12-24")).toEqual({ texte: "Aujourd’hui", retard: false });
    expect(lire("2026-12-21")).toEqual({ texte: "En retard de 3 jours", retard: true });
    expect(lire("2027-01-04").texte).toBe("Lundi 4 janvier 2027");
  });
});

it("l'étape avance après un échange, sans jamais reculer", () => {
  expect(etapeApres("a-contacter", "appel")).toBe("contacte");
  expect(etapeApres("a-contacter", "note")).toBe("a-contacter");
  expect(etapeApres("interesse", "rdv")).toBe("rdv");
  expect(etapeApres("gagne", "rdv")).toBe("gagne");
  expect(etapeApres("devis", "appel")).toBe("devis");
});

describe("fiche", () => {
  it("nettoie ce qui est saisi", () => {
    const lecture = lireFiche({ nom: " Menuiserie Essai ", telephone: "06 12 34 56 78", email: " Contact@Exemple.FR", site: "exemple.fr", siret: "123 456 789 00012", ville: "", metier: "" });
    expect(lecture).toEqual({
      ok: true,
      fiche: { nom: "Menuiserie Essai", telephone: "+33612345678", email: "contact@exemple.fr", site: "https://exemple.fr/", siret: "12345678900012" },
    });
  });
  it("dit quels champs corriger, et refuse un lien piégé", () => {
    const lecture = lireFiche({ nom: "", telephone: "06 12", email: "essai", site: "javascript:alert(1)", codePostal: "170" });
    expect(lecture).toEqual({ ok: false, champs: ["nom", "telephone", "email", "site", "codePostal"] });
  });
});

it("reconnaît le métier avec l'ancien et le nouveau code d'activité", () => {
  for (const code of ["43.22A", "43.22G", "81.30Y"]) expect(metierDepuisNaf(code)).toBe("batiment");
  expect(metierDepuisNaf("56.11G")).toBe("commerce");
  expect(metierDepuisNaf("62.01Z")).toBe("autre");
  expect(metierDepuisNaf(null)).toBeNull();
});

describe("fichier Excel", () => {
  it("lit guillemets, points-virgules et retours à la ligne", () => {
    expect(lireCsv('Nom;Notes\r\n"Bar ""Le Port""";"a;b\nc"\r\n\r\n')).toEqual([["Nom", "Notes"], ['Bar "Le Port"', "a;b\nc"]]);
  });
  it("retrouve les colonnes et les zéros perdus", () => {
    expect(lignesDuFichier("Raison sociale,Téléphone,Code Postal,Couleur\nEssai,612345678,1000,bleu")).toEqual([
      { numero: 2, saisie: { nom: "Essai", telephone: "0612345678", codePostal: "01000" } },
    ]);
    expect(lignesDuFichier("Couleur\nbleu")).toEqual([]);
  });
  it("lit aussi l'ancien codage de Windows", () => {
    expect(decoder(new Uint8Array([0x43, 0x61, 0x66, 0xe9]).buffer)).toBe("Café");
  });
  it("s'exporte sans formule cachée, et se relit", () => {
    const csv = ecrireCsv([["Nom", "Téléphone"], ['=1+1;"x"', "+33612345678"]]);
    expect(csv).toContain(`"'=1+1;""x"""`);
    expect(lignesDuFichier(csv)[0]!.saisie).toEqual({ nom: `'=1+1;"x"`, telephone: "+33612345678" });
  });
});

describe("annuaire", () => {
  const reponse = (corps: unknown, status = 200) => new Response(JSON.stringify(corps), { status });
  const entreprise = {
    nom_complet: "PLOMBERIE ESSAI", activite_principale: "43.22A", date_creation: "2026-11-01",
    siege: { siret: "12345678900012", numero_voie: "3", type_voie: "RUE", libelle_voie: "DU PORT", code_postal: "17000", libelle_commune: "LA ROCHELLE" },
  };
  const avant = new Date("2026-12-24T12:00:00Z");
  const adresses = (appel: ReturnType<typeof vi.fn>) => appel.mock.calls.map(([a]) => new URL(a as string).searchParams.get("activite_principale"));

  it("lit une entreprise et ignore les lignes incomplètes", async () => {
    const appel = vi.fn(async () => reponse({ results: [entreprise, { nom_complet: "Sans siège" }, null], total_results: 3, total_pages: 1 }));
    expect(await chercherEntreprises({ metier: "plombier", codePostal: "17000", page: 1 }, appel, avant)).toEqual({
      ok: true, total: 3, pages: 1,
      entreprises: [{ siret: "12345678900012", nom: "PLOMBERIE ESSAI", adresse: "3 RUE DU PORT", codePostal: "17000", ville: "LA ROCHELLE", naf: "43.22A", metier: "batiment", recente: true, refus: false }],
    });
    expect(adresses(appel)).toEqual(["43.22A"]);
  });
  it("signale une entreprise qui refuse le démarchage", async () => {
    const lecture = await chercherEntreprises({ nom: "x", page: 1 }, vi.fn(async () => reponse({ results: [{ ...entreprise, opposition_diffusion_commerciale: true }] })));
    expect(lecture.ok && lecture.entreprises[0]!.refus).toBe(true);
  });
  it("change de codes le 6 janvier 2027, et essaie l'autre s'il est refusé", async () => {
    const appel = vi.fn(async (a: Parameters<typeof fetch>[0]) => (String(a).includes("43.22G") ? reponse({ erreur: "code" }, 400) : reponse({ results: [] })));
    expect((await chercherEntreprises({ metier: "plombier", page: 1 }, appel, new Date("2027-01-06T08:00:00Z"))).ok).toBe(true);
    expect(adresses(appel)).toEqual(["43.22G", "43.22A"]);
  });
  it("ne plante pas quand l'annuaire est en panne", async () => {
    expect(await chercherEntreprises({ nom: "x", page: 1 }, vi.fn(async () => { throw new Error("réseau"); }))).toEqual({ ok: false });
    expect(await chercherEntreprises({ nom: "x", page: 1 }, vi.fn(async () => reponse({}, 503)))).toEqual({ ok: false });
  });
});
