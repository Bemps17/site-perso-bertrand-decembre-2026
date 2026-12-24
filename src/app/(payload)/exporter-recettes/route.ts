import config from "@payload-config";
import { getPayload } from "payload";
import { MOYEN } from "@/content/admin/documents";
import { ecrireCsv } from "@/lib/clients/fichier";
import { jourDe } from "@/lib/clients/regles";
import { nomDocument, recettes } from "@/lib/documents/documents";

/** Livre des recettes : ce qu'une micro-entreprise doit tenir, dans l'ordre des paiements. */
export async function GET(requete: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const lignes = (await recettes(payload)).map((d) => [
    jourDe(d.payeLe!), nomDocument(d), d.fige!.destinataire.nom, d.contenu.titre, (d.net / 100).toFixed(2).replace(".", ","), d.moyen && MOYEN[d.moyen], d.etat === "annule" ? "Annulée par un avoir" : "",
  ]);
  return new Response(ecrireCsv([["Reçu le", "Facture", "Client", "Prestation", "Montant en euros", "Payé par", "Remarque"], ...lignes]), {
    headers: { "Content-Type": "text/csv; charset=utf-8", "Content-Disposition": `attachment; filename="recettes-${jourDe(new Date())}.csv"`, "Cache-Control": "no-store" },
  });
}
