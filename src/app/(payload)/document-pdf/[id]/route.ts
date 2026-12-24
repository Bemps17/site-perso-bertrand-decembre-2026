import config from "@payload-config";
import { getPayload } from "payload";
import { lireDocument, nomDocument } from "@/lib/documents/documents";
import { dessiner } from "@/lib/documents/pdf";

export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { id } = await params;
  const complet = /^\d{1,9}$/.test(id) ? await lireDocument(payload, Number(id)) : null;
  if (!complet) return new Response("Document introuvable", { status: 404 });
  const nom = nomDocument(complet.document).normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
  return new Response(new Uint8Array(await dessiner(complet)), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nom}.pdf"`, "Cache-Control": "no-store" },
  });
}
