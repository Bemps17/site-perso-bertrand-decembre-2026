/**
 * Range dans Payload les réalisations écrites dans `src/content`. Une fiche déjà présente n'est jamais modifiée :
 * on peut relancer sans risque après avoir ajouté un projet dans les fichiers.
 * Lancer : pnpm payload run src/cms/importer.ts
 */
import path from "node:path";
import { getPayload } from "payload";
import { realisations, vedettes } from "@/content/realisations";
import config from "./payload.config";

const payload = await getPayload({ config });

async function image(fichier: string, alt: string): Promise<number> {
  const nom = path.basename(fichier);
  const deja = await payload.find({ collection: "images", where: { filename: { equals: nom } }, limit: 1, depth: 0 });
  if (deja.docs[0]) return deja.docs[0].id;
  const doc = await payload.create({ collection: "images", data: { alt }, filePath: path.join(process.cwd(), "public", fichier) });
  return doc.id;
}

for (const realisation of realisations) {
  // La vidéo reste dans le dépôt : voir src/content/realisations/lire.ts.
  const { slug, nom, resume, type, cadre, pourQui, probleme, reponse, lien, captures, galerie, formats } = realisation;
  const fiche = { slug, nom, resume, type, cadre, pourQui, probleme, reponse, lien };
  const deja = await payload.count({ collection: "realisations", where: { slug: { equals: fiche.slug } } });
  if (deja.totalDocs > 0) continue;
  const ids: number[] = [];
  for (const c of [...captures, ...galerie]) ids.push(await image(c.fichier, c.alt));
  await payload.create({ collection: "realisations", data: { ...fiche, vedette: vedettes.includes(realisation), formats: [...formats], captures: ids, _status: "published" } });
  payload.logger.info(`Ajoutée : ${fiche.nom}`);
}
process.exit(0);
