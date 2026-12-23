import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import type { Creneau, Echeance, TypeProjet } from "./valeurs";

export type Demande = {
  id: string;
  cree_le: Date;
  traite_le: Date | null;
  telephone: string | null;
} & (
  | { sorte: "rappel"; creneau: Creneau | null }
  | { sorte: "devis"; nom: string; email: string | null; besoin: string; type_projet: TypeProjet; echeance: Echeance | null }
);

const TABLES = { rappel: "public.rappels", devis: "public.devis" } as const;
export type Sorte = keyof typeof TABLES;

/** Les demandes vivent hors de Payload : le formulaire marche même si l'administration est en panne. */
const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

export async function compterATraiter(payload: Payload): Promise<number> {
  const { rows } = await base(payload).query<{ total: number }>(
    `select (select count(*) from ${TABLES.rappel} where traite_le is null)::int
          + (select count(*) from ${TABLES.devis} where traite_le is null)::int as total`,
  );
  return rows[0]?.total ?? 0;
}

/** À traiter : la plus ancienne d'abord, c'est elle qui attend. Traitées : la plus récente d'abord. */
export async function listerDemandes(payload: Payload, traitees: boolean, limite = 100): Promise<Demande[]> {
  const filtre = traitees ? "traite_le is not null order by traite_le desc" : "traite_le is null order by cree_le";
  const [rappels, devis] = await Promise.all([
    base(payload).query(`select 'rappel' as sorte, id, cree_le, traite_le, telephone, creneau from ${TABLES.rappel} where ${filtre} limit $1`, [limite]),
    base(payload).query(
      `select 'devis' as sorte, id, cree_le, traite_le, telephone, nom, email, besoin, type_projet, echeance
       from ${TABLES.devis} where ${filtre} limit $1`,
      [limite],
    ),
  ]);
  const toutes = [...rappels.rows, ...devis.rows] as Demande[];
  return toutes
    .sort((a, b) => (traitees ? b.traite_le!.getTime() - a.traite_le!.getTime() : a.cree_le.getTime() - b.cree_le.getTime()))
    .slice(0, limite);
}

export async function noterTraitee(payload: Payload, sorte: Sorte, id: string, traitee: boolean): Promise<void> {
  await base(payload).query(`update ${TABLES[sorte]} set traite_le = ${traitee ? "now()" : "null"} where id = $1`, [id]);
}

export async function supprimerDemande(payload: Payload, sorte: Sorte, id: string): Promise<void> {
  await base(payload).query(`delete from ${TABLES[sorte]} where id = $1 and traite_le is not null`, [id]);
}
