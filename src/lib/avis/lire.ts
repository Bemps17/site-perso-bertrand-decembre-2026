import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { lireLogos, lirePublies, type AvisPublie } from "./avis";
import { AVIS_ANNEES, type Fond } from "./regles";

export type Logo = { nom: string; fond: Fond; url: string; largeur: number; hauteur: number };
export type Confiance = { avis: readonly AvisPublie[]; logos: readonly Logo[] };

/** Les avis publiés, du plus récent au plus ancien, et les logos autorisés. Rien de tout cela n'existe dans le dépôt. */
export const lireConfiance = lire<Confiance>(ETIQUETTES.avis, { avis: [], logos: [] }, async (payload) => {
  const [avis, choisis] = await Promise.all([lirePublies(payload, AVIS_ANNEES), lireLogos(payload)]);
  const { docs } = choisis.length > 0 ? await payload.find({ collection: "images", where: { id: { in: choisis.map((l) => l.image) } }, pagination: false, depth: 0 }) : { docs: [] };
  const logos = choisis.flatMap(({ nom, fond, image }) => {
    const i = docs.find((d) => d.id === image);
    return i?.url && i.width && i.height ? [{ nom, fond, url: i.url, largeur: i.width, hauteur: i.height }] : [];
  });
  return { avis, logos };
});
