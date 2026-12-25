import { describe, expect, it } from "vitest";
import { derniersJours, nommerPage, resumer, type LigneRecue, type Pas } from "./resume";

const MAINTENANT = new Date("2026-12-25T20:00:00Z");
const ligne = (id: string, visiteur: string, debut: string, pas: Pas[], reste: Partial<Record<"ville" | "pays" | "origine" | "campagne", string>> = {}): LigneRecue => [
  id, visiteur, debut, 90, reste.ville ?? null, reste.pays ?? null, "Mobile", reste.origine ?? "$direct", reste.campagne ?? null, pas,
];
const vue = (page: string): Pas => ["", "$pageview", page];

describe("le tableau des visites", () => {
  it("compte visiteurs, visites et contacts sans doublon", () => {
    const r = resumer([
      ligne("a", "v1", "2026-12-25T10:00:00Z", [vue("/"), ["", "tarifs_ouverts", "/"], ["", "rappel_envoye", "/"]], { ville: "La Rochelle", pays: "FR", origine: "www.google.com" }),
      ligne("b", "v1", "2026-12-25T18:00:00Z", [vue("/devis/"), ["", "devis_envoye", "/devis"]], { ville: "Genève", pays: "CH", campagne: "carte" }),
      ligne("c", "v2", "2026-12-24T10:00:00Z", [vue("/"), vue("/"), vue("/realisations/pool-story")]),
    ], 7, MAINTENANT);
    expect(r).toMatchObject({ visiteurs: 2, visites: 3, pagesVues: 5, contacts: 1 });
    expect(r.jours).toHaveLength(7);
    expect(r.jours.slice(-2)).toEqual([{ jour: "2026-12-24", visites: 1 }, { jour: "2026-12-25", visites: 2 }]);
    expect(r.sources.map((s) => s.nom).sort()).toEqual(["Accès direct", "Google", "carte"].sort());
    expect(r.lieux.map((l) => l.nom)).toEqual(expect.arrayContaining(["La Rochelle", "Genève, Suisse", "Inconnu"]));
    expect(r.dernieres.map((v) => v.id)).toEqual(["b", "a", "c"]);
    expect(r.dernieres[2]?.pages).toEqual(["Accueil", "Réalisations : Pool story"]);
    expect(r.dernieres[1]?.actions).toEqual(["Tarifs ouverts", "Demande de rappel envoyée"]);
  });

  it("range une visite de nuit au bon jour français, et laisse les plus anciennes", () => {
    const nuit = ligne("a", "v", "2026-12-24T23:30:00Z", [vue("/")]);
    const veille = ligne("b", "w", "2026-12-24T22:30:00Z", [vue("/")]);
    expect(resumer([nuit, veille], 1, MAINTENANT)).toMatchObject({ visites: 1, jours: [{ jour: "2026-12-25", visites: 1 }] });
  });

  it("ne saute ni ne double un jour au changement d'heure", () => {
    expect(derniersJours(3, new Date("2026-10-25T23:30:00Z"))).toEqual(["2026-10-24", "2026-10-25", "2026-10-26"]);
  });

  it("nomme les pages, même inconnues", () => {
    expect(nommerPage("/")).toBe("Accueil");
    expect(nommerPage("/sites-web")).toBe("Sites web");
  });
});
