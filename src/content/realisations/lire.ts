import "server-only";
import type { Image, Realisation as Fiche } from "@/cms/types";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { DU_DEPOT, realisations, vedettes, type Capture, type Realisation } from ".";

type Selection = {
  /** En grand : sur l'accueil et en tête de la page des réalisations. */
  vedettes: readonly Realisation[];
  autres: readonly Realisation[];
  /** Les vedettes, puis les autres : l'ordre des fiches. */
  toutes: readonly Realisation[];
};

const ranger = (vedettes: readonly Realisation[], autres: readonly Realisation[]): Selection => ({ vedettes, autres, toutes: [...vedettes, ...autres] });

const capture = (image: number | Image): Capture[] =>
  typeof image === "object" && image.url && image.width && image.height
    ? [{ fichier: image.url, alt: image.alt, largeur: image.width, hauteur: image.height }]
    : [];

const duDepot = realisations.filter((r) => DU_DEPOT.includes(r.slug));

function versRealisation(f: Fiche): Realisation[] {
  const exemple = duDepot.find((r) => r.slug === f.slug);
  if (exemple) return [exemple];
  const [grande, petite, ...galerie] = (f.captures ?? []).flatMap(capture);
  // Un brouillon peut être incomplet : il attend ses deux captures pour se montrer, même en aperçu.
  if (!f.slug || !grande || !petite) return [];
  const { slug, nom, resume, type, formats, cadre, pourQui, probleme, reponse } = f;
  // Les vidéos restent dans le dépôt, rattachées par l'adresse de la fiche.
  const video = realisations.find((r) => r.slug === slug)?.video;
  return [{ slug, nom, resume, type, formats, cadre, pourQui, probleme, reponse, lien: f.lien ?? undefined, captures: [grande, petite], galerie, video }];
}

/** Les réalisations en ligne, dans l'ordre choisi dans l'administration. */
export const lireRealisations = lire<Selection>(ETIQUETTES.realisations, ranger(vedettes, realisations.slice(vedettes.length)), async (payload, brouillon) => {
  const { docs } = await payload.find({
    collection: "realisations",
    sort: "_order",
    limit: 100,
    depth: 1,
    draft: brouillon,
    where: brouillon ? {} : { _status: { equals: "published" } },
  });
  const enVedette = docs.filter((d) => d.vedette).flatMap(versRealisation);
  const autres = docs.filter((d) => !d.vedette).flatMap(versRealisation);
  // Rien d'importé encore : le site garde les fiches du dépôt.
  if (enVedette.length + autres.length === 0) return null;
  autres.push(...duDepot.filter((r) => ![...enVedette, ...autres].includes(r)));
  // L'accueil n'est jamais vide : sans vedette cochée, les premières fiches y montent.
  return enVedette.length > 0 ? ranger(enVedette, autres) : ranger(autres.slice(0, 4), autres.slice(4));
});
