import "server-only";
import { createHmac } from "node:crypto";
import { Pool } from "pg";
import { LIMITE_PAR_HEURE } from "./demande";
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

/** Compte puis écrit, une demande à la fois par adresse : cent envois au même moment n'en laissent pas passer plus. */
async function inserer(table: Table, empreinte: string, sql: string, valeurs: unknown[]): Promise<string | null> {
  const lien = await base().connect();
  let casse: Error | undefined;
  try {
    await lien.query("begin");
    await lien.query("select pg_advisory_xact_lock(hashtext($1))", [`${table} ${empreinte}`]);
    const { rows } = await lien.query<{ total: number }>(`select count(*)::int as total from ${table} where empreinte = $1 and cree_le > now() - interval '1 hour'`, [empreinte]);
    const id = rows[0]!.total < LIMITE_PAR_HEURE ? (await lien.query<{ id: string }>(sql, valeurs)).rows[0]!.id : null;
    await lien.query("commit");
    return id;
  } catch (erreur) {
    casse = erreur as Error;
    throw erreur;
  } finally {
    // Après une panne, la connexion se ferme : la base annule d'elle-même ce qui était commencé.
    lien.release(casse);
  }
}

export const enregistrerRappel = (demande: Rappel, empreinte: string) =>
  inserer("rappels", empreinte, "insert into rappels (telephone, creneau, emplacement, empreinte) values ($1, $2, $3, $4) returning id", [demande.telephone, demande.creneau ?? null, demande.emplacement, empreinte]);

export function enregistrerDevis(demande: Devis, empreinte: string) {
  const { typeProjet, besoin, echeance, nom, telephone, email } = demande;
  return inserer(
    "devis",
    empreinte,
    `insert into devis (type_projet, besoin, echeance, nom, telephone, email, empreinte, precisions)
     values ($1, $2, $3, $4, $5, $6, $7, $8) returning id`,
    [typeProjet, besoin, echeance ?? null, nom, telephone ?? null, email ?? null, empreinte, JSON.stringify(precisionsDe(demande))],
  );
}

export async function noterCourriel(table: Table, id: string, etat: "envoye" | "echec"): Promise<void> {
  await base().query(`update ${table} set courriel = $2 where id = $1`, [id, etat]);
}
