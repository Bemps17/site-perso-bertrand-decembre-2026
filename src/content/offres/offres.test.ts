import { expect, test } from "vitest";
import { realisations } from "@/content/realisations";
import { contenu, formations, identite, outils, sitesWeb } from ".";

test.each([
  ["sites web", sitesWeb],
  ["outils", outils],
  ["identité visuelle", identite],
  ["contenu", contenu],
  ["formations", formations],
])("%s ne cite que des réalisations qui existent", (_, offre) => {
  const slugs = realisations.map((r) => r.slug);
  for (const s of [offre.preuve ?? [], ...offre.besoins.liste.flatMap((b) => b.preuve ?? [])].flat()) expect(slugs).toContain(s);
});
