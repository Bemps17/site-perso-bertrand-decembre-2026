import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import type { Fond, Motif } from "./regles";

/**
 * L'avis d'un client et son accord pour le logo. Bertrand demande, le client écrit, Bertrand publie.
 * Aucune fonction ne permet à Bertrand d'écrire ou de corriger un avis.
 */
export type Avis = {
  client: number;
  travail: string;
  termineLe: string;
  texte: string | null;
  auteur: string | null;
  fonction: string | null;
  ecritLe: Date | null;
  publieLe: Date | null;
  motif: Motif | null;
  enAvant: boolean;
  reponse: string | null;
  /** Change avec le texte : on ne publie que ce qu'on a lu. */
  version: string | null;
  logoNom: string | null;
  logoAccordLe: Date | null;
  logoImage: number | null;
  logoFond: Fond;
};

const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

export async function lireAvisDuClient(payload: Payload, client: number): Promise<Avis | null> {
  const { rows } = await base(payload).query<Avis>(
    `select client_id as client, travail, termine_le::text as "termineLe", texte, auteur, fonction, ecrit_le as "ecritLe", publie_le as "publieLe", motif, en_avant as "enAvant", reponse, md5(texte) as version,
       logo_nom as "logoNom", logo_accord_le as "logoAccordLe", logo_image_id as "logoImage", logo_fond as "logoFond" from cms.avis where client_id = $1`,
    [client],
  );
  return rows[0] ?? null;
}

const ecrit = async (payload: Payload, sql: string, valeurs: unknown[]): Promise<boolean> => ((await base(payload).query(sql, valeurs)).rowCount ?? 0) > 0;

/* ---------- Côté Bertrand ---------- */

export const demander = (payload: Payload, client: number, travail: string, termineLe: string) =>
  ecrit(payload, "insert into cms.avis (client_id, travail, termine_le) values ($1, $2, $3) on conflict (client_id) do nothing", [client, travail, termineLe]);

/** Seulement tant que le client n'a rien donné. */
export const annulerDemande = (payload: Payload, client: number) => ecrit(payload, "delete from cms.avis where client_id = $1 and texte is null and logo_accord_le is null", [client]);

export const publier = (payload: Payload, client: number, version: string) =>
  ecrit(payload, "update cms.avis set publie_le = now(), motif = null where client_id = $1 and md5(texte) = $2 and publie_le is null", [client, version]);

export const refuser = (payload: Payload, client: number, version: string, motif: Motif) =>
  ecrit(payload, "update cms.avis set publie_le = null, en_avant = false, motif = $3 where client_id = $1 and md5(texte) = $2", [client, version, motif]);

export const mettreEnAvant = (payload: Payload, client: number, oui: boolean) => ecrit(payload, "update cms.avis set en_avant = $2 where client_id = $1 and publie_le is not null", [client, oui]);

export const repondreALAvis = (payload: Payload, client: number, reponse: string | null) => ecrit(payload, "update cms.avis set reponse = $2 where client_id = $1 and texte is not null", [client, reponse]);

/** Remplace l'image du logo, si le client a donné son accord. L'ancienne disparaît du site. */
export async function poserLogo(payload: Payload, client: number, image: number): Promise<boolean> {
  const { rows } = await base(payload).query<{ ancienne: number | null }>(
    "update cms.avis a set logo_image_id = $2 from (select logo_image_id from cms.avis where client_id = $1 for update) v where a.client_id = $1 and a.logo_accord_le is not null returning v.logo_image_id as ancienne",
    [client, image],
  );
  await supprimerImage(payload, rows[0]?.ancienne);
  return rows.length > 0;
}

export const choisirFond = (payload: Payload, client: number, fond: Fond) => ecrit(payload, "update cms.avis set logo_fond = $2 where client_id = $1", [client, fond]);

export async function retirerLogo(payload: Payload, client: number): Promise<void> {
  const { rows } = await base(payload).query<{ image: number | null }>("select logo_image_id as image from cms.avis where client_id = $1", [client]);
  await supprimerImage(payload, rows[0]?.image);
}

/** La base vide seule la case du logo quand son image disparaît. */
async function supprimerImage(payload: Payload, image: number | null | undefined) {
  if (image) await payload.delete({ collection: "images", where: { id: { equals: image } } });
}

/* ---------- Côté client ---------- */

/** Un avis modifié repasse par la relecture. */
export const ecrireAvis = (payload: Payload, client: number, a: { texte: string; auteur: string; fonction: string; accord: string }) =>
  ecrit(
    payload,
    `update cms.avis set texte = $2, auteur = $3, fonction = nullif($4, ''), accord = $5, modifie_le = case when texte is not null then now() end, ecrit_le = coalesce(ecrit_le, now()),
       publie_le = null, motif = null, en_avant = false, reponse = null where client_id = $1`,
    [client, a.texte, a.auteur, a.fonction, a.accord],
  );

export const retirerAvis = (payload: Payload, client: number) =>
  ecrit(
    payload,
    `update cms.avis set texte = null, auteur = null, fonction = null, accord = null, ecrit_le = null, modifie_le = null, publie_le = null, motif = null, en_avant = false, reponse = null where client_id = $1`,
    [client],
  );

export const accorderLogo = (payload: Payload, client: number, nom: string, accord: string) =>
  ecrit(payload, "update cms.avis set logo_nom = $2, logo_accord = $3, logo_accord_le = now() where client_id = $1 and logo_accord_le is null", [client, nom, accord]);

export async function reprendreLogo(payload: Payload, client: number): Promise<void> {
  await retirerLogo(payload, client);
  await base(payload).query("update cms.avis set logo_nom = null, logo_accord = null, logo_accord_le = null, logo_image_id = null where client_id = $1", [client]);
}

/* ---------- Sur le tableau de bord ---------- */

export type EnAttente = { client: number; nom: string; avis: boolean };

/** Les avis à relire et les logos à poser. */
export async function lireEnAttente(payload: Payload): Promise<EnAttente[]> {
  const { rows } = await base(payload).query<EnAttente>(
    `select c.id as client, c.nom, (a.texte is not null and a.publie_le is null and a.motif is null) as avis from cms.avis a join cms.clients c on c.id = a.client_id
     where (a.texte is not null and a.publie_le is null and a.motif is null) or (a.logo_accord_le > now() - interval '30 days' and a.logo_image_id is null) order by coalesce(a.modifie_le, a.ecrit_le, a.logo_accord_le) desc limit 5`,
  );
  return rows;
}

/* ---------- Sur le site ---------- */

export type AvisPublie = { client: number; travail: string; termineLe: string; texte: string; auteur: string; fonction: string | null; publieLe: string; modifieLe: string | null; enAvant: boolean; reponse: string | null };

export async function lirePublies(payload: Payload, annees: number): Promise<AvisPublie[]> {
  const { rows } = await base(payload).query<AvisPublie>(
    `select client_id as client, travail, termine_le::text as "termineLe", texte, auteur, fonction, to_char(publie_le at time zone 'Europe/Paris', 'YYYY-MM-DD') as "publieLe",
       to_char(modifie_le at time zone 'Europe/Paris', 'YYYY-MM-DD') as "modifieLe", en_avant as "enAvant", reponse
     from cms.avis where publie_le > now() - make_interval(years => $1) order by avis.publie_le desc`,
    [annees],
  );
  return rows;
}

export type LogoPublie = { nom: string; fond: Fond; image: number };

export async function lireLogos(payload: Payload): Promise<LogoPublie[]> {
  const { rows } = await base(payload).query<LogoPublie>(`select logo_nom as nom, logo_fond as fond, logo_image_id as image from cms.avis where logo_accord_le is not null and logo_image_id is not null order by logo_accord_le desc`);
  return rows;
}
