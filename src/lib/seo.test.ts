import { expect, test } from "vitest";
import { site } from "@/content/site";
import { filAriane, jsonSur, metadonnees } from "./seo";

test("chaque page a son adresse de référence et son image de partage", () => {
  const m = metadonnees({ titre: "Devis", description: "Texte", chemin: "/devis" });
  expect(m).toMatchObject({ title: "Devis", alternates: { canonical: "/devis" }, openGraph: { url: "/devis", images: [{ url: "/partage.jpg" }] } });
  expect(metadonnees({ titre: site.titre, description: "", chemin: "/" }).title).toEqual({ absolute: site.titre });
});

test("un texte ne peut pas refermer la balise des données structurées", () => {
  const json = jsonSur(filAriane([{ nom: "</script>", chemin: "/" }]));
  expect(json).not.toContain("<");
  expect(JSON.parse(json).itemListElement[0]).toMatchObject({ position: 1, name: "</script>" });
});
