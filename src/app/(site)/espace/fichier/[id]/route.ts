import { lireSession } from "@/lib/espace/acces";
import { ouvrirPayload } from "@/lib/espace/base";
import { telecharger } from "@/lib/espace/depot";
import { trouverFichier } from "@/lib/espace/echanges";

export async function GET(_: Request, { params }: { params: Promise<{ id: string }> }) {
  const session = await lireSession();
  if (!session) return new Response("Connexion requise", { status: 401 });
  const { id } = await params;
  const fichier = /^\d{1,9}$/.test(id) ? await trouverFichier(await ouvrirPayload(), Number(id), session.client) : null;
  return fichier ? telecharger(fichier.cle, fichier.nom, fichier.type) : new Response("Fichier introuvable", { status: 404 });
}
