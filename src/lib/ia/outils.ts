import "server-only";
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Payload } from "payload";
import sharp from "sharp";
import { z } from "zod";
import { CONSIGNES } from "@/content/ia";
import { A_DECRIRE, contenuImage, creerLienPhoto, photoRecue } from "./acces";

const texte = (t: string, isError = false) => ({ content: [{ type: "text" as const, text: t }], isError });
const LECTURE = { readOnlyHint: true, openWorldHint: false } as const;
const ECRITURE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
const id = z.number().int().positive();

/** Tout ce que l'IA du propriétaire peut faire. Ce qui n'est pas écrit ici lui est fermé. */
export function serveurIA(payload: Payload, origine: string): McpServer {
  const serveur = new McpServer({ name: "mon-site", version: "1.0.0" }, { instructions: CONSIGNES });

  serveur.registerTool("mes_realisations", { title: "Voir mes réalisations", description: "Liste des réalisations du site, brouillons compris.", annotations: LECTURE }, async () => {
    const { docs } = await payload.find({ collection: "realisations", draft: true, depth: 0, limit: 100 });
    return texte(JSON.stringify(docs.map((r) => ({ id: r.id, nom: r.nom, resume: r.resume, etat: r._status === "published" ? "en ligne" : "brouillon", photos: r.captures }))));
  });

  serveur.registerTool("lire_une_realisation", { title: "Lire une réalisation", description: "Tous les textes d'une réalisation, dans sa dernière version.", inputSchema: { id }, annotations: LECTURE }, async ({ id }) => {
    const r = await payload.findByID({ collection: "realisations", id, draft: true, depth: 0, disableErrors: true });
    if (!r) return texte("Cette réalisation n'existe pas.", true);
    const { nom, resume, pourQui, probleme, reponse, type, formats, cadre, captures, _status } = r;
    return texte(JSON.stringify({ id, nom, resume, pourQui, probleme, reponse, type, formats, cadre, photos: captures, etat: _status === "published" ? "en ligne" : "brouillon" }));
  });

  serveur.registerTool(
    "lien_pour_envoyer_une_photo",
    { title: "Donner un lien d'envoi de photo", description: "Lien à usage unique, valable quinze minutes, où la personne choisit une photo sur son téléphone. Un nouveau lien annule le précédent.", annotations: ECRITURE },
    async () => texte(`${origine}/espace/photo/${await creerLienPhoto(payload)}`),
  );

  serveur.registerTool("voir_la_photo_recue", { title: "Voir la photo reçue", description: "Montre la dernière photo envoyée par le lien, avec son numéro.", annotations: LECTURE }, async () => {
    const image = await photoRecue(payload);
    if (!image) return texte("Aucune photo reçue pour l'instant.", true);
    const apercu = await sharp(await contenuImage(image)).resize({ width: 1000, height: 1000, fit: "inside", withoutEnlargement: true }).jpeg({ quality: 75 }).toBuffer();
    return { content: [{ type: "image" as const, data: apercu.toString("base64"), mimeType: "image/jpeg" }, { type: "text" as const, text: `Photo numéro ${image.id}. Description : ${image.alt}` }] };
  });

  serveur.registerTool(
    "decrire_la_photo",
    { title: "Décrire la photo reçue", description: "Enregistre une phrase qui dit ce que montre la dernière photo reçue.", inputSchema: { description: z.string().trim().min(5).max(200) }, annotations: ECRITURE },
    async ({ description }) => {
      const image = await photoRecue(payload);
      if (!image) return texte("Aucune photo reçue pour l'instant.", true);
      await payload.update({ collection: "images", id: image.id, data: { alt: description } });
      return texte(`Description enregistrée pour la photo ${image.id}.`);
    },
  );

  const champs = {
    nom: z.string().trim().min(1).max(60),
    resume: z.string().trim().min(1).max(90).describe("Une phrase, neuf mots environ"),
    pourQui: z.string().trim().min(1).max(240),
    probleme: z.string().trim().min(1).max(240).describe("Le besoin de départ"),
    reponse: z.string().trim().min(1).max(320).describe("Ce que ça fait"),
    type: z.enum(["site", "outil", "identite"]),
    formats: z.array(z.enum(["Site web", "Appli à installer", "Appli Android", "Identité visuelle"])).min(1),
    cadre: z.string().trim().min(1).max(90).describe("Projet personnel, projet client ou modèle de démonstration. À demander, jamais à supposer"),
    photos: z.array(id).max(30).describe("Numéros des photos, dans l'ordre. Il en faut deux pour publier"),
  };

  async function enregistrer({ photos, ...fiche }: Partial<z.infer<z.ZodObject<typeof champs>>>, id?: number) {
    if (photos?.length) {
      const { docs } = await payload.find({ collection: "images", where: { id: { in: photos } }, depth: 0, limit: photos.length });
      if (docs.length < new Set(photos).size) return texte("Une de ces photos n'existe pas.", true);
      if (docs.some((i) => i.alt === A_DECRIRE)) return texte("Une photo n'a pas encore de description. Utilisez decrire_la_photo.", true);
    }
    const data = { ...fiche, ...(photos && { captures: photos }), _status: "draft" as const };
    // `draft: true` : la version en ligne, s'il y en a une, ne bouge pas.
    const doc = id
      ? await payload.update({ collection: "realisations", id, draft: true, data, depth: 0 })
      : await payload.create({ collection: "realisations", draft: true, data: data as never, depth: 0 });
    return texte(`Brouillon enregistré. À relire et à publier ici : ${origine}/admin/collections/realisations/${doc.id}`);
  }

  serveur.registerTool("preparer_une_realisation", { title: "Préparer une réalisation", description: "Crée une nouvelle réalisation, en brouillon.", inputSchema: champs, annotations: ECRITURE }, (fiche) => enregistrer(fiche));

  serveur.registerTool(
    "proposer_une_modification",
    { title: "Proposer une modification", description: "Prépare en brouillon le changement d'une réalisation. Ne donner que ce qui change. `photos` remplace toute la liste.", inputSchema: { id, ...z.object(champs).partial().shape }, annotations: ECRITURE },
    async ({ id, ...fiche }) => {
      if (!(await payload.findByID({ collection: "realisations", id, draft: true, depth: 0, disableErrors: true }))) return texte("Cette réalisation n'existe pas.", true);
      return enregistrer(fiche, id);
    },
  );

  return serveur;
}
