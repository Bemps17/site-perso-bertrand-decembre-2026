import { Pool } from "pg";
import { VERSIONS, type Sorte } from "../../content/admin/versions";
import { trier } from "./trier";

/** Table `technique.erreurs`, hors de Payload et de la sauvegarde. Une ligne par sorte d'erreur, avec un compteur. */
export type Note = { id: number; sorte: Sorte; lieu: string; code: string; trace: string; version: string; nombre: number; premiere: Date; derniere: Date };

let reserve: Pool | undefined;

function base(): Pool | undefined {
  // Les aperçus partagent la vraie base : leurs essais n'ont rien à faire dans le journal du site en ligne.
  if (!process.env.DATABASE_URL || process.env.VERCEL_ENV === "preview") return undefined;
  if (!reserve) {
    reserve = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, connectionTimeoutMillis: 3000, query_timeout: 3000, idleTimeoutMillis: 5000 });
    reserve.on("error", () => {});
  }
  return reserve;
}

/** Ne lance jamais d'erreur : noter une panne ne doit pas en causer une autre. */
export async function noterErreur(sorte: Sorte, lieu: string, erreur: unknown): Promise<void> {
  try {
    const e = trier(sorte, lieu, erreur);
    await base()?.query(
      `with vieilles as (delete from technique.erreurs where derniere < now() - interval '90 days')
       insert into technique.erreurs (sorte, lieu, code, trace, version) values ($1, $2, $3, $4, $5)
       on conflict (sorte, lieu, code) do update set nombre = technique.erreurs.nombre + 1, derniere = now(), trace = excluded.trace, version = excluded.version`,
      [e.sorte, e.lieu, e.code, e.trace, VERSIONS[0].numero],
    );
  } catch {
    console.error("journal_erreurs");
  }
}
