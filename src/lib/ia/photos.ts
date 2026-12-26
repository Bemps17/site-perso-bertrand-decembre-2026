import "server-only";
import sharp from "sharp";
import { z } from "zod";
import { A_DECRIRE, PHOTOS_MAX, contenuImage, creerLienPhoto, photosRecues } from "./acces";
import { ECRITURE, LECTURE, numero, texte, type Contexte } from "./commun";

/** Assez petit pour en montrer plusieurs à la fois, assez grand pour les décrire. */
const COTE = 800;
const PAR_APPEL = 4;

export function outilsPhotos({ serveur, payload, origine }: Contexte) {
  serveur.registerTool(
    "lien_pour_envoyer_une_photo",
    { title: "Donner un lien d'envoi de photos", description: `Lien valable quinze minutes, où la personne choisit une ou plusieurs photos sur son téléphone, ${PHOTOS_MAX} au plus. Un nouveau lien annule le précédent.`, annotations: ECRITURE },
    async () => texte(`${origine}/espace/photo/${await creerLienPhoto(payload)}`),
  );

  serveur.registerTool(
    "voir_les_photos",
    { title: "Voir les photos", description: `Montre des photos avec leur numéro, ${PAR_APPEL} au plus par appel. Sans numéro : les dernières envoyées par le lien.`, inputSchema: { numeros: z.array(numero).max(PAR_APPEL).optional() }, annotations: LECTURE },
    async ({ numeros }) => {
      const demandees = numeros?.length ? numeros : await photosRecues(payload);
      if (demandees.length === 0) return texte("Aucune photo reçue pour l'instant.", true);
      const { docs } = await payload.find({ collection: "images", where: { id: { in: demandees.slice(0, PAR_APPEL) } }, depth: 0, limit: PAR_APPEL, sort: "id" });
      const vues = await Promise.all(
        docs.map(async (image) => {
          const apercu = await sharp(await contenuImage(image)).resize({ width: COTE, height: COTE, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 70 }).toBuffer();
          return [{ type: "text" as const, text: `Photo numéro ${image.id}. Description : ${image.alt}` }, { type: "image" as const, data: apercu.toString("base64"), mimeType: "image/jpeg" }];
        }),
      );
      const suite = demandees.slice(PAR_APPEL);
      return { content: [...vues.flat(), ...(suite.length ? [{ type: "text" as const, text: `Encore à regarder : ${suite.join(", ")}` }] : [])] };
    },
  );

  serveur.registerTool(
    "decrire_les_photos",
    { title: "Décrire les photos reçues", description: "Enregistre, pour chaque photo reçue, une phrase qui dit ce qu'elle montre.", inputSchema: { photos: z.array(z.object({ numero, description: z.string().trim().min(5).max(200) })).min(1).max(PHOTOS_MAX) }, annotations: ECRITURE },
    async ({ photos }) => {
      const recues = await photosRecues(payload);
      const { docs } = await payload.find({ collection: "images", where: { id: { in: photos.map((p) => p.numero) } }, depth: 0, limit: PHOTOS_MAX });
      // Les autres images sont déjà sur le site : leur description ne se change que dans l'administration.
      const permises = new Set(docs.filter((i) => recues.includes(i.id) || i.alt === A_DECRIRE).map((i) => i.id));
      const refusees = photos.filter((p) => !permises.has(p.numero)).map((p) => p.numero);
      if (refusees.length) return texte(`Ces photos ne viennent pas du dernier envoi : ${refusees.join(", ")}.`, true);
      for (const p of photos) await payload.update({ collection: "images", id: p.numero, data: { alt: p.description } });
      return texte(`Descriptions enregistrées : ${photos.map((p) => p.numero).join(", ")}.`);
    },
  );

  serveur.registerTool("mes_photos", { title: "Voir ma banque d'images", description: "Numéros et descriptions des images déjà sur le site, les plus récentes d'abord.", annotations: LECTURE }, async () => {
    const { docs } = await payload.find({ collection: "images", depth: 0, limit: 200, sort: "-createdAt", select: { alt: true } });
    return texte(JSON.stringify(docs.map((i) => ({ numero: i.id, description: i.alt }))));
  });
}
