import { expect, test } from "vitest";
import { realisations } from "@/content/realisations";
import { outils, sitesWeb } from ".";

test.each([
  ["sites web", sitesWeb],
  ["outils", outils],
])("%s ne cite que des réalisations qui existent", (_, offre) => {
  const slugs = realisations.map((r) => r.slug);
  for (const s of [offre.preuve, ...offre.besoins.liste.flatMap((b) => b.preuve ?? [])]) expect(slugs).toContain(s);
});
