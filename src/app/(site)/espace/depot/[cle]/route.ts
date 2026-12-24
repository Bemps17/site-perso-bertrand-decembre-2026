import { ouvrirPayload } from "@/lib/espace/base";
import { LOCAL, deposerEnLocal } from "@/lib/espace/depot";
import { envoiAttendu } from "@/lib/espace/echanges";
import { TAILLE_MAX } from "@/lib/espace/regles";

/** Remplace le stockage privé en local et dans la CI. En ligne, cette adresse n'existe pas. */
export async function PUT(requete: Request, { params }: { params: Promise<{ cle: string }> }) {
  const { cle } = await params;
  if (!LOCAL || !/^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/.test(cle) || !(await envoiAttendu(await ouvrirPayload(), cle))) return new Response(null, { status: 404 });
  const contenu = new Uint8Array(await requete.arrayBuffer());
  if (contenu.length > TAILLE_MAX) return new Response(null, { status: 413 });
  await deposerEnLocal(cle, contenu);
  return new Response(null, { status: 200 });
}
