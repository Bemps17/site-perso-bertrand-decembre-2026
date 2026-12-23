import { existsSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { realisations, vedettes } from ".";

describe("fiches des réalisations", () => {
  it("leurs adresses sont différentes, et quatre au moins sont en vedette", () => {
    expect(vedettes.length).toBeGreaterThanOrEqual(4);
    expect(vedettes.length).toBeLessThanOrEqual(7);
    expect(new Set(realisations.map((r) => r.slug)).size).toBe(realisations.length);
  });

  it.each(realisations)("$nom : captures présentes et décrites, textes courts", (r) => {
    for (const capture of [...r.captures, ...r.galerie]) {
      expect(existsSync(`public${capture.fichier}`), capture.fichier).toBe(true);
      expect(capture.alt).not.toBe("");
    }
    if (r.video) for (const f of [r.video.fichier, r.video.affiche]) expect(existsSync(`public${f}`), f).toBe(true);
    for (const texte of [r.pourQui, r.probleme, r.reponse]) {
      expect(texte.split(/\s+/).length).toBeLessThanOrEqual(25);
    }
  });
});
