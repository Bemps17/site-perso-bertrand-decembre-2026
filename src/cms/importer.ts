/**
 * Range dans Payload les réalisations écrites dans `src/content`. Une fiche déjà présente n'est jamais modifiée :
 * on peut relancer sans risque après avoir ajouté un projet dans les fichiers.
 * Lancer : pnpm payload run src/cms/importer.ts
 */
import path from "node:path";
import { getPayload } from "payload";
import { texteRiche } from "@/content/articles";
import { anciens } from "@/content/articles/anciens";
import { reecrits } from "@/content/articles/reecrits";
import { articles } from "@/content/articles/textes";
import { realisations, vedettes } from "@/content/realisations";
import config from "./payload.config";

const payload = await getPayload({ config });

async function image({ fichier, alt, credit, creditLien }: { fichier: string; alt: string; credit?: string; creditLien?: string }): Promise<number> {
  const nom = path.basename(fichier);
  const deja = await payload.find({ collection: "images", where: { filename: { equals: nom } }, limit: 1, depth: 0 });
  if (deja.docs[0]) return deja.docs[0].id;
  const doc = await payload.create({ collection: "images", data: { alt, credit, creditLien }, filePath: path.join(process.cwd(), "public", fichier) });
  return doc.id;
}

for (const realisation of realisations) {
  // La vidéo reste dans le dépôt : voir src/content/realisations/lire.ts.
  const { slug, nom, resume, type, cadre, pourQui, probleme, reponse, lien, captures, galerie, formats } = realisation;
  const fiche = { slug, nom, resume, type, cadre, pourQui, probleme, reponse, lien };
  const deja = await payload.count({ collection: "realisations", where: { slug: { equals: fiche.slug } } });
  if (deja.totalDocs > 0) continue;
  const ids: number[] = [];
  for (const c of [...captures, ...galerie]) ids.push(await image(c));
  await payload.create({ collection: "realisations", data: { ...fiche, vedette: vedettes.includes(realisation), formats: [...formats], captures: ids, _status: "published" } });
  payload.logger.info(`Ajoutée : ${fiche.nom}`);
}

// Les premiers articles, une seule fois et en brouillon : Bertrand les relit, puis les publie lui-même.
if ((await payload.count({ collection: "articles" })).totalDocs === 0) {
  for (const { couverture, corps, relu, ...article } of articles) {
    await payload.create({
      collection: "articles",
      draft: true,
      data: { ...article, relu, couverture: couverture && (await image(couverture)), corps: { root: corps } as never, sources: [...article.sources], _status: "draft" },
    });
    payload.logger.info(`Article à relire : ${article.titre}`);
  }
}

/** L'image d'un ancien article vient du site de novembre 2026. Sans réponse, l'article s'importe sans image. */
async function ancienneImage({ adresse, nom, alt }: (typeof anciens)[number]["image"]): Promise<number | undefined> {
  try {
    const reponse = await fetch(adresse, { signal: AbortSignal.timeout(20_000) });
    if (!reponse.ok) throw new Error(`réponse ${reponse.status}`);
    const data = Buffer.from(await reponse.arrayBuffer());
    const mimetype = reponse.headers.get("content-type") ?? "image/webp";
    return (await payload.create({ collection: "images", data: { alt }, file: { data, name: nom, mimetype, size: data.length } })).id;
  } catch (erreur) {
    payload.logger.warn(`Image non reprise : ${nom} (${erreur instanceof Error ? erreur.message : erreur})`);
    return undefined;
  }
}

// Les articles de l'ancien site, une seule fois eux aussi : en supprimer un ne le fait pas revenir.
if ((await payload.count({ collection: "articles", where: { slug: { in: anciens.map((a) => a.slug) } } })).totalDocs === 0) {
  for (const { image: couverture, corps, description, ...article } of anciens) {
    await payload.create({
      collection: "articles",
      draft: true,
      data: { ...article, format: "article", origine: "assiste", relu: false, seo: { description }, couverture: await ancienneImage(couverture), corps: { root: texteRiche(corps) } as never, _status: "draft" },
    });
    payload.logger.info(`Ancien article à relire : ${article.titre}`);
  }
}

// Réécritures : seulement à la place d'un ancien brouillon que personne n'a ouvert puis enregistré depuis son import.
for (const { remplace, corps, sources, ...article } of reecrits) {
  const { docs: [ancien] } = await payload.find({ collection: "articles", where: { slug: { equals: remplace } }, limit: 1, depth: 0, draft: true });
  if (!ancien) continue;
  if (ancien._status === "published" || ancien.relu || Date.parse(ancien.updatedAt) - Date.parse(ancien.createdAt) > 60_000) {
    payload.logger.warn(`Gardé tel quel, car modifié depuis : ${ancien.titre}`);
    continue;
  }
  await payload.update({ collection: "articles", id: ancien.id, draft: true, data: { ...article, corps: { root: corps } as never, sources: [...sources], _status: "draft" } });
  if (typeof ancien.couverture === "number") await payload.update({ collection: "images", id: ancien.couverture, data: { alt: `Illustration de l’article : ${article.titre}` } });
  payload.logger.info(`Article réécrit, à relire : ${article.titre}`);
}
process.exit(0);
