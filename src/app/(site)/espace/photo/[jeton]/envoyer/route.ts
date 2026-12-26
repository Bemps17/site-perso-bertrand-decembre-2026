import sharp from "sharp";
import { ouvrirPayload } from "@/lib/espace/base";
import { lienPhotoValable, recevoirPhoto } from "@/lib/ia/acces";

/** Vercel refuse les envois de plus de 4,5 Mo : le navigateur réduit la photo avant. */
const POIDS_MAX = 4_400_000;

export async function POST(requete: Request, { params }: { params: Promise<{ jeton: string }> }) {
  const payload = await ouvrirPayload();
  if (!(await lienPhotoValable(payload, (await params).jeton))) return new Response(null, { status: 410 });
  if (Number(requete.headers.get("content-length")) > POIDS_MAX) return new Response(null, { status: 413 });
  const contenu = Buffer.from(await requete.arrayBuffer());
  if (contenu.length > POIDS_MAX) return new Response(null, { status: 413 });
  // Le type annoncé ne prouve rien : c'est le contenu qui dit si c'est bien une photo.
  const format = await sharp(contenu).metadata().then((m) => m.format, () => null);
  if (format !== "jpeg") return new Response(null, { status: 415 });
  await recevoirPhoto(payload, contenu);
  return new Response(null, { status: 201 });
}
