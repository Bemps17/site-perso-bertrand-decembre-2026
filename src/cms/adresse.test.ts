import { describe, expect, it } from "vitest";
import { realisations } from "@/content/realisations";
import { adresseWebOuPage } from "./adresse";

describe("adresse pour essayer un projet", () => {
  it("accepte le lien de chaque fiche du dépôt", () => {
    for (const { slug, lien } of realisations) expect(adresseWebOuPage(lien), slug).toBe(true);
  });

  it("refuse ce qui n'est ni une page du site ni une adresse sûre", () => {
    for (const lien of ["http://exemple.fr", "//exemple.fr", "/\\exemple.fr", "javascript:alert(1)", "charte"]) expect(adresseWebOuPage(lien), lien).not.toBe(true);
  });
});
