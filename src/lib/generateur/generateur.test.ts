import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { BESOINS, COULEURS } from "@/content/generateur";
import { familleLibre, familles } from "@/content/generateur/familles";
import { resumer } from "./ebauche";
import { dansLaVille, fabriquer, trouverFamille, type Demande } from "./fabriquer";

const demande = (d: Partial<Demande> = {}): Demande => ({ activite: "menuisier", nom: "", ville: "", besoins: [...BESOINS], style: "clair", services: "", ...d });

const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!;
};

describe("la famille d'une activité", () => {
  it.each([
    ["Menuisier ébéniste", "batiment"], ["Électricien", "batiment"], ["salon de coiffure", "coiffure"], ["Pâtisserie", "boulangerie"], ["mécano", "garage"],
    ["Ostéopathe", "sante"], ["Chambres d’hôtes", "gite"], ["Avocate", "conseil"], ["fleuriste", "boutique"], ["professeur de yoga", "sport"],
    ["barbier", "coiffure"], ["bar à vin", "restaurant"], ["Salon de thé", "restaurant"], ["Auto-école", "garage"], ["apiculteur", "nature"], ["dompteur de licornes", "libre"],
  ])("%s", (activite, cle) => expect(trouverFamille(activite).cle).toBe(cle));
});

describe("la page fabriquée", () => {
  it("n'exécute rien de ce que le visiteur écrit", () => {
    const html = fabriquer(demande({ activite: `<img src=x onerror=alert(1)>`, nom: `"><script>alert(1)</script>`, ville: "<b>", services: "</style><script>x</script>" }));
    expect(html.match(/<script/g)).toHaveLength(1);
    expect(html).not.toContain("<img src=x");
    expect(html).not.toContain("<b>,");
  });
  it("contient ce qui est demandé, et rien d'autre", () => {
    const html = fabriquer(demande({ besoins: ["prix"] }));
    expect(html).toContain('id="prix"');
    expect(html).not.toContain('id="avis"');
    expect(html).toContain('href="#contact">Nous joindre');
  });
  it("mène chaque lien à une partie qui existe", () => {
    for (const style of ["clair", "chaleureux", "nuit"] as const) {
      const html = fabriquer(demande({ style }));
      for (const [, id] of html.matchAll(/href="#([^"]+)"/g)) expect(html).toContain(`id="${id}"`);
    }
  });
  it("reprend les services écrits", () => expect(fabriquer(demande({ services: "escaliers\n\nParquets" }))).toMatch(/<h3>Escaliers<\/h3><\/li><li><h3>Parquets/));
});

it("accorde la ville", () => expect(["La Rochelle", "Le Mans", "Les Sables", ""].map(dansLaVille)).toEqual(["à La Rochelle", "au Mans", "aux Sables", ""]));

it("porte du texte blanc lisible sur chaque couleur", () => {
  for (const c of [...Object.values(COULEURS), familleLibre.couleur, ...familles.map((f) => f.couleur)]) expect(1.05 / (luminance(c) + 0.05), c).toBeGreaterThan(4.5);
});

it("trouve chaque photo", () => {
  for (const [fichier] of [...familles, familleLibre].flatMap((f) => f.photos)) expect(existsSync(`public${fichier}`), fichier).toBe(true);
});

it("prépare la demande de devis", () => {
  const { besoin, entreprise, fonctions } = resumer(demande({ nom: "Bois clair", ville: "Niort", besoins: ["devis", "photos"], couleur: "vert" }));
  expect(entreprise).toBe("Bois clair");
  expect(fonctions).toEqual(["devis"]);
  expect(besoin).toContain("Activité : menuisier, Niort");
  expect(besoin).toContain("clair, vert");
});
