import { nomDocument } from "@/lib/documents/documents";
import { lireSession } from "@/lib/espace/acces";
import { ouvrirPayload } from "@/lib/espace/base";
import { lireSonDocument } from "@/lib/espace/signature";
import { dessiner, reponsePdf } from "@/lib/documents/pdf";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await lireSession();
  if (!session) return new Response("Connexion requise", { status: 401 });
  const complet = await lireSonDocument(await ouvrirPayload(), session.client, (await params).id);
  return complet ? reponsePdf(nomDocument(complet.document), await dessiner(complet)) : new Response("Document introuvable", { status: 404 });
}
