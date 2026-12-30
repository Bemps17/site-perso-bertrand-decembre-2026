import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import type { Note } from "./journal";

const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

export async function lireErreurs(payload: Payload): Promise<Note[]> {
  const { rows } = await base(payload).query<Note>("select * from technique.erreurs where derniere > now() - interval '90 days' order by derniere desc limit 50");
  return rows;
}

export async function compterErreurs(payload: Payload): Promise<number> {
  const { rows } = await base(payload).query<{ total: number }>("select count(*)::int as total from technique.erreurs where derniere > now() - interval '90 days'");
  return rows[0]?.total ?? 0;
}

export const effacerErreur = (payload: Payload, id: number) => base(payload).query("delete from technique.erreurs where id = $1", [id]);
