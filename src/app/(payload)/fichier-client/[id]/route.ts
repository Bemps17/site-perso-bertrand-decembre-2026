import config from "@payload-config";
import { getPayload } from "payload";
import { telecharger } from "@/lib/espace/depot";
import { trouverFichier } from "@/lib/espace/echanges";

export async function GET(requete: Request, { params }: { params: Promise<{ id: string }> }) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { id } = await params;
  const fichier = /^\d{1,9}$/.test(id) ? await trouverFichier(payload, Number(id)) : null;
  return fichier ? telecharger(fichier.cle, fichier.nom, fichier.type) : new Response("Fichier introuvable", { status: 404 });
}
