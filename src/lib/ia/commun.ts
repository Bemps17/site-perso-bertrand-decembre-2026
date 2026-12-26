import "server-only";
import type { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import type { Payload } from "payload";
import { z } from "zod";
import { A_DECRIRE } from "./acces";
import { cheminAdmin, noterAttente } from "./attente";

export type Contexte = { serveur: McpServer; payload: Payload; origine: string };

export const texte = (t: string, isError = false) => ({ content: [{ type: "text" as const, text: t }], isError });
export const LECTURE = { readOnlyHint: true, openWorldHint: false } as const;
export const ECRITURE = { readOnlyHint: false, destructiveHint: false, openWorldHint: false } as const;
export const numero = z.number().int().positive();
export const ligne = (max: number) => z.string().trim().min(1).max(max);
export const etat = (statut: string | null | undefined) => (statut === "published" ? "en ligne" : "brouillon");

/** Une photo inventée, ou sans description, n'entre dans aucun brouillon. */
export async function refusPhotos(payload: Payload, photos: readonly number[]): Promise<string | null> {
  if (photos.length === 0) return null;
  const { docs } = await payload.find({ collection: "images", where: { id: { in: [...photos] } }, depth: 0, limit: photos.length });
  if (docs.length < new Set(photos).size) return "Une de ces photos n'existe pas.";
  const muettes = docs.filter((i) => i.alt === A_DECRIRE).map((i) => i.id);
  return muettes.length ? `Pas encore de description pour : ${muettes.join(", ")}. Utilisez decrire_les_photos.` : null;
}

/** Fin commune de toutes les écritures : l'élément attend Bertrand, et l'IA lui donne le lien. */
export async function brouillonPret({ payload, origine }: Contexte, element: Parameters<typeof noterAttente>[1]) {
  await noterAttente(payload, element);
  return texte(`Brouillon enregistré. À relire et à publier ici : ${origine}${cheminAdmin(element)}`);
}
