import { mkdir, readFile, rm, stat, writeFile } from "node:fs/promises";
import path from "node:path";
import { DeleteObjectsCommand, GetObjectCommand, HeadObjectCommand, PutObjectCommand, S3Client } from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import { enPieceJointe } from "./regles";

/**
 * Où dorment les fichiers des clients : un compartiment privé, à part des images du site.
 * Le navigateur envoie et reçoit sans passer par le site (Vercel s'arrête à 4,5 Mo), avec des adresses signées de cinq minutes.
 * Sans stockage (en local et dans la CI), ils vont dans medias/clients.
 */
const SEAU = "clients";
const DUREE = 300;
const DOSSIER = path.join(process.cwd(), "medias", "clients");

const { S3_ADRESSE, S3_CLE, S3_SECRET } = process.env;
const s3 =
  S3_ADRESSE && S3_CLE && S3_SECRET
    ? new S3Client({ endpoint: S3_ADRESSE, region: "eu-central-1", forcePathStyle: true, requestChecksumCalculation: "WHEN_REQUIRED", credentials: { accessKeyId: S3_CLE, secretAccessKey: S3_SECRET } })
    : null;
/** Le dépôt local n'existe jamais en ligne. */
export const LOCAL = !s3 && !process.env.VERCEL;

const local = (cle: string) => path.join(DOSSIER, /^[0-9a-f-]{36}$/.exec(cle)![0]);

export async function adresseDEnvoi(cle: string, type: string, taille: number): Promise<string> {
  if (!s3) return `/espace/depot/${cle}`;
  return getSignedUrl(s3, new PutObjectCommand({ Bucket: SEAU, Key: cle, ContentType: type, ContentLength: taille }), { expiresIn: DUREE, signableHeaders: new Set(["content-type", "content-length"]) });
}

/** La taille réellement reçue, ou `null` si rien n'est arrivé. */
export async function tailleRecue(cle: string): Promise<number | null> {
  try {
    if (s3) return (await s3.send(new HeadObjectCommand({ Bucket: SEAU, Key: cle }))).ContentLength ?? null;
    return (await stat(local(cle))).size;
  } catch {
    return null;
  }
}

/** Le contenu, pour en faire une image du site. */
export async function lireContenu(cle: string): Promise<Buffer> {
  if (!s3) return readFile(local(cle));
  const { Body } = await s3.send(new GetObjectCommand({ Bucket: SEAU, Key: cle }));
  return Buffer.from(await Body!.transformToByteArray());
}

export async function telecharger(cle: string, nom: string, type: string): Promise<Response> {
  const entetes = { "Cache-Control": "private, no-store", "X-Content-Type-Options": "nosniff" };
  if (s3) {
    const commande = new GetObjectCommand({ Bucket: SEAU, Key: cle, ResponseContentDisposition: enPieceJointe(nom), ResponseContentType: type });
    return new Response(null, { status: 302, headers: { ...entetes, Location: await getSignedUrl(s3, commande, { expiresIn: DUREE }) } });
  }
  return new Response(new Uint8Array(await readFile(local(cle))), { headers: { ...entetes, "Content-Type": type, "Content-Disposition": enPieceJointe(nom) } });
}

export async function effacer(cles: string[]): Promise<void> {
  if (cles.length === 0) return;
  if (!s3) return void (await Promise.all(cles.map((c) => rm(local(c), { force: true }))));
  const { Errors } = await s3.send(new DeleteObjectsCommand({ Bucket: SEAU, Delete: { Objects: cles.map((Key) => ({ Key })), Quiet: true } }));
  if (Errors?.length) throw new Error(`${Errors.length} fichiers non effacés`);
}

export async function deposerEnLocal(cle: string, contenu: Uint8Array): Promise<void> {
  await mkdir(DOSSIER, { recursive: true });
  await writeFile(local(cle), contenu);
}
