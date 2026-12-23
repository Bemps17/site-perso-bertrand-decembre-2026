import "server-only";
import type { Image, Realisation as Fiche } from "@/cms/types";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { realisations, type Capture, type Realisation } from ".";

const capture = (image: number | Image): Capture[] =>
  typeof image === "object" && image.url && image.width && image.height
    ? [{ fichier: image.url, alt: image.alt, largeur: image.width, hauteur: image.height }]
    : [];

function versRealisation(f: Fiche): Realisation[] {
  const [grande, petite, ...autres] = (f.captures ?? []).flatMap(capture);
  if (!f.slug || !grande || !petite) return [];
  const { slug, nom, resume, type, formats, cadre, pourQui, probleme, reponse } = f;
  return [{ slug, nom, resume, type, formats, cadre, pourQui, probleme, reponse, lien: f.lien ?? undefined, captures: [grande, petite, ...autres] }];
}

/** Les réalisations en ligne, dans l'ordre choisi dans l'administration. */
export const lireRealisations = lire<readonly Realisation[]>(ETIQUETTES.realisations, realisations, async (payload, brouillon) => {
  const { docs } = await payload.find({
    collection: "realisations",
    sort: "_order",
    limit: 100,
    depth: 1,
    draft: brouillon,
    where: brouillon ? {} : { _status: { equals: "published" } },
  });
  const fiches = docs.flatMap(versRealisation);
  // Rien d'importé encore : le site garde les fiches du dépôt.
  return fiches.length > 0 ? fiches : null;
});
