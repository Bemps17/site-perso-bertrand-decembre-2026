import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { noterErreur } from "@/lib/erreurs/journal";
import { lireDocument, nomDocument } from "./documents";

/**
 * Garde en base le PDF des documents finalisés : la sauvegarde du Drive le copie sans passer par le site.
 * Un document finalisé ne change plus ; seule une signature en ligne s'y ajoute. À appeler après coup : ce qui manque est rattrapé la fois suivante.
 */
export async function garderPdfs(payload: Payload): Promise<void> {
  try {
    const { pool } = payload.db as unknown as PostgresAdapter;
    const { rows } = await pool.query<{ id: number }>(
      `select d.id from cms.documents d left join cms.pdfs p on p.document_id = d.id
       where d.numero is not null and p.signe is distinct from exists (select 1 from cms.signatures s where s.document_id = d.id) order by d.id limit 20`,
    );
    if (rows.length === 0) return;
    const { dessiner } = await import("./pdf");
    for (const { id } of rows) {
      const complet = await lireDocument(payload, id);
      if (!complet) continue;
      const pdf = await dessiner(complet);
      await pool.query(
        "insert into cms.pdfs (document_id, nom, signe, pdf) values ($1, $2, $3, $4) on conflict (document_id) do update set nom = excluded.nom, signe = excluded.signe, pdf = excluded.pdf",
        [id, nomDocument(complet.document), complet.document.signe, pdf],
      );
    }
  } catch (erreur) {
    console.error("copies_pdf", erreur instanceof Error ? erreur.name : "");
    await noterErreur("pdf", "copies_pdf", erreur);
  }
}
