import { expect, test } from "vitest";
import { site } from "@/content/site";
import { DESCRIPTION_MAX, filAriane, jsonSur, metadonnees, raccourcir, titreComplet } from "./seo";

test("chaque page a son adresse de référence et son image de partage", () => {
  const m = metadonnees({ titre: "Devis", description: "Texte", chemin: "/devis" });
  expect(m).toMatchObject({ title: { absolute: `Devis | ${site.nom}` }, alternates: { canonical: "/devis" }, openGraph: { url: "/devis", images: [{ url: "/partage.jpg" }] } });
  expect(metadonnees({ titre: site.titre, description: "", chemin: "/" }).title).toEqual({ absolute: site.titre });
});

test("le nom suit le titre, sauf s'il y est déjà ou s'il le rend trop long", () => {
  expect(titreComplet("Demander un devis")).toBe(`Demander un devis | ${site.nom}`);
  expect(titreComplet(`Charte de ${site.nom}`)).toBe(`Charte de ${site.nom}`);
  const long = "Création de logo et charte graphique à La Rochelle";
  expect(titreComplet(long)).toBe(long);
});

test("une description trop longue s'arrête entre deux mots", () => {
  expect(raccourcir("Un texte court.")).toBe("Un texte court.");
  const coupe = raccourcir("Une phrase, ".repeat(20));
  expect(coupe.length).toBeLessThanOrEqual(DESCRIPTION_MAX);
  expect(coupe).toMatch(/(phrase|Une)…$/);
});

test("un texte ne peut pas refermer la balise des données structurées", () => {
  const json = jsonSur(filAriane([{ nom: "</script>", chemin: "/" }]));
  expect(json).not.toContain("<");
  expect(JSON.parse(json).itemListElement[0]).toMatchObject({ position: 1, name: "</script>" });
});
