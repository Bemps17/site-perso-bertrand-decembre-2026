import { expect, test } from "vitest";
import { ADMIN_AVIS, AVIS_CLIENT, CONFIANCE } from "@/content/avis";
import { MOTIFS, estUnLogo, moisLisible } from "./regles";

test("la date du travail se lit en mois, sans glisser au mois voisin", () => {
  expect(moisLisible("2026-12-01")).toBe("décembre 2026");
  expect(moisLisible("2026-12-31")).toBe("décembre 2026");
});

test("seules les images que le site sait afficher servent de logo", () => {
  expect(["logo.PNG", "logo.webp", "photo.jpeg"].every(estUnLogo)).toBe(true);
  expect(["logo.svg", "logo.pdf", "logo.heic", "png"].some(estUnLogo)).toBe(false);
});

test("un choix d'avis est annoncé, et chaque refus a sa raison", () => {
  expect(CONFIANCE.choisis(2, 5)).toContain("sur 5");
  expect(CONFIANCE.choisis(2, 2)).toBe("");
  for (const m of MOTIFS) expect(AVIS_CLIENT.etat.refus(m)).toContain(ADMIN_AVIS.motif[m]);
});
