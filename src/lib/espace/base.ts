import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import { getPayload, type Payload } from "payload";
import config from "@payload-config";

export type Requete = { query: <T>(sql: string, valeurs?: unknown[]) => Promise<{ rows: T[] }> };

export const ouvrirPayload = () => getPayload({ config });
export const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;
