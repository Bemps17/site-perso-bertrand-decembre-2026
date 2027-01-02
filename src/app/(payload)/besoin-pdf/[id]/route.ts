import config from "@payload-config";
import { getPayload } from "payload";
import { lireBesoin } from "@/lib/besoins/besoins";
import { dessinerRecap } from "@/lib/besoins/recap-pdf";
import { reponsePdf } from "@/lib/documents/pdf";

export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { id } = await params;
  const besoin = /^\d{1,9}$/.test(id) ? await lireBesoin(payload, Number(id)) : null;
  return besoin ? reponsePdf(`Besoins ${besoin.reference}`, await dessinerRecap(besoin, "Bertrand Fouquet")) : new Response("Questionnaire introuvable", { status: 404 });
}
