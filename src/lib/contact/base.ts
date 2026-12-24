import "server-only";
import { createHmac } from "node:crypto";
import { Pool } from "pg";
import { precisionsDe } from "./precisions";
import type { Devis, Rappel } from "./schema";

type Table = "rappels" | "devis";

let reserve: Pool | undefined;

function base(): Pool {
  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) throw new Error("DATABASE_URL absente");
  if (!reserve) {
    reserve = new Pool({ connectionString, max: 3, connectionTimeoutMillis: 5000, query_timeout: 5000 });
    // Sans écouteur, une connexion coupée au repos arrêterait le serveur.
    reserve.on("error", () => {});
  }
  return reserve;
}

/** Empreinte de l'adresse IP, sans retour possible et différente chaque jour. */
export function empreinteIp(ip: string): string {
  const jour = new Date().toISOString().slice(0, 10);
  return createHmac("sha256", process.env.DATABASE_URL ?? "").update(`${jour} ${ip}`).digest("hex").slice(0, 32);
}

export async function compterRecents(table: Table, empreinte: string): Promise<number> {
  const { rows } = await base().query<{ total: number }>(
    `select count(*)::int as total from ${table} where empreinte = $1 and cree_le > now() - interval '1 hour'`,
    [empreinte],
  );
  return rows[0]?.total ?? 0;
}

export async function enregistrerRappel(demande: Rappel, empreinte: string): Promise<string> {
  const { rows } = await base().query<{ id: string }>(
    "insert into rappels (telephone, creneau, emplacement, empreinte) values ($1, $2, $3, $4) returning id",
    [demande.telephone, demande.creneau ?? null, demande.emplacement, empreinte],
  );
  if (!rows[0]) throw new Error("Demande non enregistrée");
  return rows[0].id;
}

export async function enregistrerDevis(demande: Devis, empreinte: string): Promise<string> {
  const { typeProjet, besoin, echeance, nom, telephone, email } = demande;
  const { rows } = await base().query<{ id: string }>(
    `insert into devis (type_projet, besoin, echeance, nom, telephone, email, empreinte, precisions)
     values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
    [typeProjet, besoin, echeance ?? null, nom, telephone ?? null, email ?? null, empreinte, JSON.stringify(precisionsDe(demande))],
  );
  if (!rows[0]) throw new Error("Demande non enregistrée");
  return rows[0].id;
}

export async function noterCourriel(table: Table, id: string, etat: "envoye" | "echec"): Promise<void> {
  await base().query(`update ${table} set courriel = $2 where id = $1`, [id, etat]);
}
