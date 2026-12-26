import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { Payload } from "payload";
import { empreinte, nouveauJeton } from "@/lib/espace/secrets";

/*
 * L'accès de l'IA du propriétaire. Rangé dans les cases de Payload, comme les autres clés : hors sauvegarde.
 * Seule l'empreinte de la clé est gardée. Cette clé n'ouvre que `/ia`, jamais l'administration ni l'API de Payload.
 */
const CLE = "ia-cle";
const PASSAGE = "ia-passage";
const PHOTO = "ia-photo";
const DUREE_LIEN = 15 * 60 * 1000;
/** Tant que la photo porte ce texte, elle ne peut entrer dans aucun brouillon. */
export const A_DECRIRE = "[À DÉCRIRE]";

type Cle = { empreinte: string; depuis: string };
type Photo = { empreinte?: string; fin?: number; image?: number };
export type EtatIA = { depuis: string; vue: string | null } | null;

export async function etatIA(payload: Payload): Promise<EtatIA> {
  const [cle, passage] = await Promise.all([payload.kv.get<Cle>(CLE), payload.kv.get<{ le: string }>(PASSAGE)]);
  return cle && { depuis: cle.depuis, vue: passage?.le ?? null };
}

/** Une seule clé à la fois : en créer une éteint la précédente. */
export async function creerCle(payload: Payload): Promise<string> {
  await couperIA(payload);
  const cle = nouveauJeton();
  await payload.kv.set(CLE, { empreinte: empreinte(cle), depuis: new Date().toISOString() });
  return cle;
}

export async function couperIA(payload: Payload): Promise<void> {
  await Promise.all([CLE, PASSAGE, PHOTO].map((c) => payload.kv.delete(c)));
}

export async function cleValable(payload: Payload, entete: string | null): Promise<boolean> {
  const cle = /^Bearer (\S{20,200})$/.exec(entete ?? "")?.[1];
  if (!cle || (await payload.kv.get<Cle>(CLE))?.empreinte !== empreinte(cle)) return false;
  await payload.kv.set(PASSAGE, { le: new Date().toISOString() });
  return true;
}

/** Un seul lien ouvert à la fois. */
export async function creerLienPhoto(payload: Payload): Promise<string> {
  const jeton = nouveauJeton();
  await payload.kv.set(PHOTO, { empreinte: empreinte(jeton), fin: Date.now() + DUREE_LIEN });
  return jeton;
}

export async function lienPhotoValable(payload: Payload, jeton: string): Promise<boolean> {
  const photo = await payload.kv.get<Photo>(PHOTO);
  return photo?.empreinte === empreinte(jeton) && (photo.fin ?? 0) > Date.now();
}

/** Le lien s'éteint avant l'enregistrement : deux envois en même temps n'en font pas deux images. */
export async function recevoirPhoto(payload: Payload, contenu: Buffer): Promise<void> {
  await payload.kv.delete(PHOTO);
  const { id } = await payload.create({
    collection: "images",
    data: { alt: A_DECRIRE },
    file: { data: contenu, mimetype: "image/jpeg", name: `photo-${new Date().toISOString().slice(0, 10)}.jpg`, size: contenu.length },
  });
  await payload.kv.set(PHOTO, { image: id });
}

export async function photoRecue(payload: Payload) {
  const id = (await payload.kv.get<Photo>(PHOTO))?.image;
  return id ? payload.findByID({ collection: "images", id, disableErrors: true }) : null;
}

export async function contenuImage({ url, filename }: { url?: string | null; filename?: string | null }): Promise<Buffer> {
  // Sans stockage en ligne (en local et dans la CI), les images sont dans medias/.
  if (!url?.startsWith("http")) return readFile(path.join(process.cwd(), "medias", path.basename(filename ?? "")));
  const reponse = await fetch(url, { signal: AbortSignal.timeout(15_000) });
  if (!reponse.ok) throw new Error(`Image illisible : ${reponse.status}`);
  return Buffer.from(await reponse.arrayBuffer());
}
