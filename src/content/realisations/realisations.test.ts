import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { realisations } from ".";

describe("fiches des réalisations", () => {
  it("il y en a 4 à 7, avec des adresses différentes", () => {
    expect(realisations.length).toBeGreaterThanOrEqual(4);
    expect(realisations.length).toBeLessThanOrEqual(7);
    expect(new Set(realisations.map((r) => r.slug)).size).toBe(realisations.length);
  });

  it.each(realisations)("$nom : captures présentes et décrites, textes courts", (r) => {
    for (const capture of r.captures) {
      expect(existsSync(`public${capture.fichier}`), capture.fichier).toBe(true);
      expect(capture.alt).not.toBe("");
    }
    for (const texte of [r.pourQui, r.probleme, r.reponse]) {
      expect(texte.split(/\s+/).length).toBeLessThanOrEqual(25);
    }
  });
});
