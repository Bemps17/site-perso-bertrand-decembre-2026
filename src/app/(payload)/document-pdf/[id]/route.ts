import config from "@payload-config";
import { getPayload } from "payload";
import { lireDocument, nomDocument } from "@/lib/documents/documents";
import { dessiner, reponsePdf } from "@/lib/documents/pdf";
import { pdfSigne } from "@/lib/espace/signature";

/** `?original` rend le PDF exact que le client avait sous les yeux en signant. */
export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { id } = await params;
  const complet = /^\d{1,9}$/.test(id) ? await lireDocument(payload, Number(id)) : null;
  const original = new URL(requete.url).searchParams.has("original");
  const pdf = complet && (original ? await pdfSigne(payload, complet.document.id) : await dessiner(complet));
  return pdf ? reponsePdf(nomDocument(complet!.document), pdf) : new Response("Document introuvable", { status: 404 });
}
