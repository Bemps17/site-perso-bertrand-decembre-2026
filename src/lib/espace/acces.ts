import "server-only";
import { cookies, headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";
import type { Payload } from "payload";
import { base, ouvrirPayload } from "./base";
import { INVITATION_JOURS, SESSION_JOURS } from "./regles";
import { reseau } from "../reseau";
import { chiffrer, empreinte, nouveauJeton, verifier } from "./secrets";

/** Qui peut entrer dans un espace client. Bertrand invite, le client choisit son mot de passe. */
const COOKIE = "espace";
const JOUR = 24 * 60 * 60;

export type Acces = { inviteLe: Date; invitationFin: Date | null; ouvertLe: Date | null; email: string | null; vuLe: Date | null };

export async function lireAcces(payload: Payload, client: number): Promise<Acces | null> {
  const { rows } = await base(payload).query<Acces>(
    `select invite_le as "inviteLe", case when invitation_fin > now() then invitation_fin end as "invitationFin", ouvert_le as "ouvertLe", email, vu_le as "vuLe"
     from espace.acces where client_id = $1`,
    [client],
  );
  return rows[0] ?? null;
}

/** Rend le lien secret, une seule fois. Un nouveau lien annule le précédent ; l'ancien mot de passe marche jusqu'à ce qu'il soit utilisé. */
export async function inviter(payload: Payload, client: number): Promise<string> {
  const jeton = nouveauJeton();
  await base(payload).query(
    `insert into espace.acces (client_id, invitation, invitation_fin) values ($1, $2, now() + $3 * interval '1 day')
     on conflict (client_id) do update set invitation = excluded.invitation, invitation_fin = excluded.invitation_fin, invite_le = now()`,
    [client, empreinte(jeton), INVITATION_JOURS],
  );
  return jeton;
}

/** Coupe l'accès tout de suite, sessions comprises. Les messages et les fichiers restent sur la fiche. */
export const fermer = (payload: Payload, client: number) => base(payload).query("delete from espace.acces where client_id = $1", [client]);

export type Invite = { client: number; nom: string; email: string | null };

export async function lireInvitation(jeton: string): Promise<Invite | null> {
  if (!/^[\w-]{43}$/.test(jeton)) return null;
  const { rows } = await base(await ouvrirPayload()).query<Invite>(
    `select c.id as client, coalesce(c.interlocuteur, c.nom) as nom, coalesce(a.email, c.email) as email
     from espace.acces a join cms.clients c on c.id = a.client_id where a.invitation = $1 and a.invitation_fin > now()`,
    [empreinte(jeton)],
  );
  return rows[0] ?? null;
}

/** Le lien ne sert qu'une fois : la même requête l'éteint et pose le mot de passe. */
export async function accepterInvitation(jeton: string, email: string, motDePasse: string): Promise<"ok" | "perimee" | "prise"> {
  const invite = await lireInvitation(jeton);
  if (!invite) return "perimee";
  const pool = base(await ouvrirPayload());
  const secret = await chiffrer(motDePasse);
  try {
    const { rows } = await pool.query(
      `update espace.acces set email = $2, mot_de_passe = $3, ouvert_le = coalesce(ouvert_le, now()), invitation = null, invitation_fin = null
       where invitation = $1 and invitation_fin > now() returning client_id`,
      [empreinte(jeton), email, secret],
    );
    if (!rows[0]) return "perimee";
  } catch (erreur) {
    // 23505 : cette adresse ouvre déjà un autre espace.
    if ((erreur as { code?: string }).code === "23505") return "prise";
    throw erreur;
  }
  await pool.query("delete from espace.sessions where client_id = $1", [invite.client]);
  await ouvrirSession(invite.client);
  return "ok";
}

export const adresseIp = async () => (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";

/**
 * Cinq essais par compte, vingt par connexion internet, sur un quart d'heure.
 * L'essai est écrit avant d'être compté : cent envois au même moment ne passent pas entre les mailles.
 */
export async function compterEssai(limites: Record<string, number>): Promise<boolean> {
  const pool = base(await ouvrirPayload());
  const cles = Object.keys(limites);
  await pool.query("delete from espace.essais where le < now() - interval '1 day'");
  const { rows: ecrits } = await pool.query<{ id: string }>("insert into espace.essais (cle) select unnest($1::text[]) returning id", [cles]);
  const { rows } = await pool.query<{ cle: string; n: number }>(
    "select cle, count(*)::int as n from espace.essais where cle = any($1) and le > now() - interval '15 minutes' group by cle",
    [cles],
  );
  if (rows.every((r) => r.n <= limites[r.cle]!)) return true;
  // Un essai refusé ne prolonge pas l'attente.
  await pool.query("delete from espace.essais where id = any($1::bigint[])", [ecrits.map((e) => e.id)]);
  return false;
}

export async function connecter(email: string, motDePasse: string): Promise<"ok" | "faux" | "attendre"> {
  const pool = base(await ouvrirPayload());
  const compte = empreinte(`compte ${email}`);
  if (!(await compterEssai({ [compte]: 5, [empreinte(`ip ${reseau(await adresseIp())}`)]: 20 }))) return "attendre";
  const { rows } = await pool.query<{ client: number; secret: string }>("select client_id as client, mot_de_passe as secret from espace.acces where email = $1", [email]);
  if (!(await verifier(motDePasse, rows[0]?.secret))) return "faux";
  await pool.query("delete from espace.essais where cle = $1", [compte]);
  await ouvrirSession(rows[0]!.client);
  return "ok";
}

async function ouvrirSession(client: number): Promise<void> {
  const jeton = nouveauJeton();
  const pool = base(await ouvrirPayload());
  await pool.query("delete from espace.sessions where fin < now()");
  await pool.query("insert into espace.sessions (empreinte, client_id, fin) values ($1, $2, now() + $3 * interval '1 day')", [empreinte(jeton), client, SESSION_JOURS]);
  (await cookies()).set(COOKIE, jeton, { httpOnly: true, secure: Boolean(process.env.VERCEL), sameSite: "lax", path: "/espace", maxAge: SESSION_JOURS * JOUR });
}

export async function deconnecter(): Promise<void> {
  const jeton = (await cookies()).get(COOKIE)?.value;
  if (jeton) await base(await ouvrirPayload()).query("delete from espace.sessions where empreinte = $1", [empreinte(jeton)]);
  (await cookies()).delete({ name: COOKIE, path: "/espace" });
}

export type Session = { client: number; nom: string; entreprise: string; email: string; ouvertLe: Date; connecteLe: Date };

/** Le client connecté, ou rien. Son numéro vient toujours d'ici, jamais de l'adresse ni du formulaire. */
export const lireSession = cache(async (): Promise<Session | null> => {
  const jeton = (await cookies()).get(COOKIE)?.value;
  if (!jeton || !process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET) return null;
  const { rows } = await base(await ouvrirPayload()).query<Session>(
    `with s as (select client_id, cree_le from espace.sessions where empreinte = $1 and fin > now()),
     vu as (update espace.acces set vu_le = now() where client_id = (select client_id from s) and (vu_le is null or vu_le < now() - interval '5 minutes'))
     select c.id as client, coalesce(c.interlocuteur, c.nom) as nom, c.nom as entreprise, a.email, a.ouvert_le as "ouvertLe", s.cree_le as "connecteLe"
     from s join espace.acces a on a.client_id = s.client_id join cms.clients c on c.id = s.client_id where a.ouvert_le is not null`,
    [empreinte(jeton)],
  );
  return rows[0] ?? null;
});

export async function exigerClient(): Promise<{ payload: Payload; session: Session }> {
  const session = await lireSession();
  if (!session) redirect("/espace/connexion");
  return { payload: await ouvrirPayload(), session };
}

/** Pour la preuve d'une signature. */
export async function origineDeLaRequete(): Promise<{ ip: string; navigateur: string }> {
  return { ip: (await adresseIp()).slice(0, 60), navigateur: ((await headers()).get("user-agent") ?? "inconnu").slice(0, 400) };
}
