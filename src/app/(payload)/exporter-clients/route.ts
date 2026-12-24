import config from "@payload-config";
import { getPayload } from "payload";
import { ETAPE, FICHE, METIER, ORIGINE } from "@/content/admin/clients";
import { ecrireCsv } from "@/lib/clients/fichier";
import { tousLesClients } from "@/lib/clients/fiches";
import { jourDe } from "@/lib/clients/regles";

/** Toutes les fiches dans un fichier qu'Excel ouvre directement, et que « Importer » sait relire. */
export async function GET(requete: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { champs } = FICHE;
  const entete = ["Entreprise", "Contact", champs.telephone, champs.email, "Site", champs.adresse, champs.codePostal, champs.ville, champs.siret, champs.metier, "Étape", FICHE.suite, "Quand", "Notes", "Origine", "Dernier échange", "Ne plus contacter"];
  const lignes = (await tousLesClients(payload)).map((c) => [
    c.nom, c.interlocuteur, c.telephone, c.email, c.site, c.adresse, c.codePostal, c.ville, c.siret, c.metier && METIER[c.metier], ETAPE[c.etape], c.action,
    c.actionLe && jourDe(c.actionLe), c.notes, ORIGINE[c.origine], jourDe(c.dernierEchange), c.nePlusContacter ? "Oui" : "",
  ]);
  return new Response(ecrireCsv([entete, ...lignes]), {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="clients-${jourDe(new Date())}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
