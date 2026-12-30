import "server-only";
import type { Payload } from "payload";
import { noterErreur } from "@/lib/erreurs/journal";
import { base } from "./base";
import { adresseDEnvoi, effacer, tailleRecue } from "./depot";
import { FICHIERS_MAX, lireFichier, type RefusFichier } from "./regles";

/** Messages et fichiers entre Bertrand et un client. Chaque requête porte le numéro du client : personne ne lit chez un autre. */
export type Message = { id: number; duClient: boolean; texte: string; le: Date; lu: boolean };
export type Fichier = { id: number; duClient: boolean; nom: string; taille: number; le: Date };

export async function lireMessages(payload: Payload, client: number): Promise<Message[]> {
  const { rows } = await base(payload).query<Message>(
    `select * from (select id, du_client as "duClient", texte, cree_le as le, lu_le is not null as lu from cms.messages where client_id = $1 order by id desc limit 300) m order by id`,
    [client],
  );
  return rows;
}

export async function lireFichiers(payload: Payload, client: number): Promise<Fichier[]> {
  const { rows } = await base(payload).query<Fichier>(
    `select id, du_client as "duClient", nom, taille, cree_le as le from cms.fichiers where client_id = $1 and pret_le is not null order by id desc`,
    [client],
  );
  return rows;
}

/** Celui qui ouvre l'espace a lu ce que l'autre y a mis. */
export async function marquerLu(payload: Payload, client: number, parLeClient: boolean): Promise<void> {
  for (const table of ["cms.messages", "cms.fichiers"])
    await base(payload).query(`update ${table} set lu_le = now() where client_id = $1 and du_client = $2 and lu_le is null`, [client, !parLeClient]);
}

const toucher = (payload: Payload, client: number) => payload.update({ collection: "clients", id: client, data: { dernierEchange: new Date().toISOString() } });

/** Faux si le client écrit plus de trente messages en une heure. */
export async function envoyerMessage(payload: Payload, client: number, duClient: boolean, texte: string): Promise<boolean> {
  const { rows } = await base(payload).query(
    `insert into cms.messages (client_id, du_client, texte)
     select $1, $2, $3 where not $2 or (select count(*) from cms.messages where client_id = $1 and du_client and cree_le > now() - interval '1 hour') < 30 returning id`,
    [client, duClient, texte],
  );
  if (!rows[0]) return false;
  await toucher(payload, client);
  return true;
}

export type Envoi = { ok: true; id: number; adresse: string; type: string } | { ok: false; raison: RefusFichier | "nombre" };

export async function preparerFichier(payload: Payload, client: number, duClient: boolean, nom: string, taille: number): Promise<Envoi> {
  const lu = lireFichier(nom, taille);
  if (!lu.ok) return lu;
  const pool = base(payload);
  // Un envoi interrompu ne prend pas de place dans le compte du client.
  const { rows: restes } = await pool.query<{ cle: string }>("delete from cms.fichiers where client_id = $1 and pret_le is null and cree_le < now() - interval '1 hour' returning cle", [client]);
  await effacer(restes.map((r) => r.cle)).catch((erreur: unknown) => noterErreur("fichiers", "espace_effacement", erreur));
  const { rows } = await pool.query<{ id: number; cle: string }>(
    `insert into cms.fichiers (client_id, du_client, nom, type, taille)
     select $1, $2, $3, $4, $5 where (select count(*) from cms.fichiers where client_id = $1) < $6 returning id, cle`,
    [client, duClient, lu.nom, lu.type, taille, FICHIERS_MAX],
  );
  if (!rows[0]) return { ok: false, raison: "nombre" };
  return { ok: true, id: rows[0].id, type: lu.type, adresse: await adresseDEnvoi(rows[0].cle, lu.type, taille) };
}

/** Le fichier n'apparaît qu'une fois arrivé, à la taille annoncée. */
export async function confirmerFichier(payload: Payload, client: number, duClient: boolean, id: number): Promise<boolean> {
  const pool = base(payload);
  const { rows } = await pool.query<{ cle: string; taille: number }>("select cle, taille from cms.fichiers where id = $1 and client_id = $2 and du_client = $3 and pret_le is null", [id, client, duClient]);
  const f = rows[0];
  if (!f || (await tailleRecue(f.cle)) !== f.taille) return false;
  await pool.query("update cms.fichiers set pret_le = now() where id = $1", [id]);
  await toucher(payload, client);
  return true;
}

export type FichierGarde = { cle: string; nom: string; type: string };

/** Sert au dépôt local seulement : l'envoi doit être attendu. */
export async function envoiAttendu(payload: Payload, cle: string): Promise<boolean> {
  return (await base(payload).query("select 1 from cms.fichiers where cle = $1 and pret_le is null", [cle])).rows.length > 0;
}

/** `client` absent : c'est Bertrand qui demande, il voit tout. */
export async function trouverFichier(payload: Payload, id: number, client?: number): Promise<FichierGarde | null> {
  const { rows } = await base(payload).query<FichierGarde>("select cle, nom, type from cms.fichiers where id = $1 and pret_le is not null and ($2::int is null or client_id = $2)", [id, client ?? null]);
  return rows[0] ?? null;
}

/** Le client retire ce qu'il a déposé ; Bertrand peut tout retirer. */
export async function retirerFichier(payload: Payload, client: number, parLeClient: boolean, id: number): Promise<void> {
  const { rows } = await base(payload).query<{ cle: string }>("delete from cms.fichiers where id = $1 and client_id = $2 and (not $3 or du_client) returning cle", [id, client, parLeClient]);
  await effacer(rows.map((r) => r.cle));
}

export type Nouveau = { client: number; nom: string; messages: number; fichiers: number };

/** Ce que les clients ont envoyé et que Bertrand n'a pas encore ouvert, le plus récent d'abord. */
export async function lireNouveaux(payload: Payload, combien: number, client?: number): Promise<Nouveau[]> {
  const { rows } = await base(payload).query<Nouveau>(
    `select c.id as client, c.nom, count(n.message)::int as messages, count(n.fichier)::int as fichiers from cms.clients c join (
       select client_id, id as message, null::int as fichier, cree_le from cms.messages where du_client and lu_le is null
       union all select client_id, null, id, cree_le from cms.fichiers where du_client and lu_le is null and pret_le is not null
     ) n on n.client_id = c.id where $2::int is null or c.id = $2 group by c.id order by max(n.cree_le) desc limit $1`,
    [combien, client ?? null],
  );
  return rows;
}
