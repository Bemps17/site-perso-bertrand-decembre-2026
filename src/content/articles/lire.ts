import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import type { Article as Fiche } from "@/cms/types";
import { articles } from "./textes";
import { JOURNAL, typo, type ArticleLu, type Billet, type Couverture, type Noeud } from ".";

/** Un aperçu Vercel montre aussi ce qui attend une relecture. En production, jamais. */
const APERCU = process.env.VERCEL_ENV === "preview";

function couverture(image: Fiche["couverture"]): Couverture | undefined {
  if (!image || typeof image !== "object" || !image.url || !image.width || !image.height) return undefined;
  const { url, alt, width, height, credit, creditLien, sizes } = image;
  return { fichier: url, alt, largeur: width, hauteur: height, credit: credit ?? undefined, creditLien: creditLien ?? undefined, partage: sizes?.partage?.url ?? undefined };
}

function versBillet(f: Fiche): Billet[] {
  // Un brouillon peut être incomplet : il attend l'essentiel pour se montrer, même en aperçu.
  if (!f.titre || !f.chapo || !f.categorie) return [];
  const photos = f.categorie === JOURNAL ? (f.photos ?? []).flatMap((p) => couverture(p) ?? []) : [];
  const commun = { titre: typo(f.titre), chapo: typo(f.chapo), categorie: f.categorie, couverture: couverture(f.couverture) ?? photos[0], publieLe: f.publieLe ?? f.updatedAt, relu: Boolean(f.relu) && f._status === "published" };
  if (f.format === "lien") {
    const { adresse, site, auteur, langue } = f.lien ?? {};
    return adresse && site ? [{ ...commun, format: "lien", adresse, site, auteur: auteur ?? undefined, langue: langue ?? "fr" }] : [];
  }
  if (!f.slug || !f.corps) return [];
  return [{
    ...commun,
    format: "article",
    slug: f.slug,
    corps: f.corps.root as Noeud,
    photos,
    sources: (f.sources ?? []).map(({ titre, adresse, consulteLe }) => ({ titre, adresse, consulteLe })),
    seo: { titre: f.seo?.titre || f.titre, description: f.seo?.description || f.chapo },
    misAJourLe: f.misAJourLe ?? undefined,
    origine: f.origine ?? "ecrit",
    offreLiee: f.offreLiee ?? undefined,
  }];
}

/** Tout ce qui est en ligne sur le blog, du plus récent au plus ancien. */
export const lireBillets = lire<readonly Billet[]>(ETIQUETTES.articles, articles.filter((a) => a.relu || APERCU), async (payload, brouillon) => {
  const tout = brouillon || APERCU;
  const { docs } = await payload.find({
    collection: "articles",
    sort: "-publieLe",
    limit: 200,
    depth: 2,
    draft: tout,
    where: tout ? {} : { _status: { equals: "published" } },
  });
  return docs.flatMap(versBillet);
});

/** Ceux qui ont leur page : les liens ouvrent le site d'origine. */
export const lireArticles = async (): Promise<readonly ArticleLu[]> => (await lireBillets()).filter((b) => b.format === "article");
