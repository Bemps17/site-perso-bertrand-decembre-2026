import { existsSync, readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { charte, contraste, couleur, couleurs, DOSSIER } from ".";

describe("charte graphique", () => {
  it("les couleurs sont celles de la feuille de style", () => {
    const styles = readFileSync("src/app/design-system.css", "utf8").toLowerCase();
    for (const { hex } of couleurs) expect(styles, hex).toContain(hex.toLowerCase());
  });

  it("une paire permise se lit, une paire interdite non", () => {
    for (const { fond, texte, permis } of charte.couleurs.paires) expect(contraste(couleur(fond).hex, couleur(texte).hex) >= 4.5, `${texte} sur ${fond}`).toBe(permis);
  });

  it("les fichiers montrés existent, avec le bon orange", () => {
    expect(existsSync(`public${DOSSIER}`)).toBe(true);
    for (const { versions } of charte.logo.groupes)
      for (const { sombre, clair } of versions) for (const f of [sombre, clair]) expect(readFileSync(`public${f}`, "utf8").toLowerCase(), f).not.toContain("#ff9a0a");
  });
});
