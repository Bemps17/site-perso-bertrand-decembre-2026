import { type PostgresAdapter, sql } from "@payloadcms/db-postgres";
import { APIError, type CollectionAfterOperationHook, type Endpoint, type Payload, type PayloadRequest, jwtSign } from "payload";
import { MESSAGES } from "../content/admin/acces";
import { nomAppareil } from "./nom-appareil";

/*
 * Appareils de confiance de l'administration.
 * La durée d'une connexion est dans le jeton signé, donc tenue par le serveur : le cookie, lui, garde la durée la plus longue.
 * La liste est dans le schéma `espace`, hors de la sauvegarde du Drive, comme les autres accès.
 */
const HEURE = 60 * 60;
export const JOURS_CONFIANCE = 90;
export const DUREE_CONFIANCE = JOURS_CONFIANCE * 24 * HEURE;
const DUREE_COURTE = 12 * HEURE;

export type Appareil = { session: string; nom: string; depuis: string; vu: string; ici: boolean };

type Resultat = { token?: string; refreshedToken?: string; exp?: number };

/** Dans la transaction en cours s'il y en a une : la session vient d'y être écrite, et attendre une autre connexion bloquerait tout. */
async function sgbd(req: PayloadRequest) {
  const base = req.payload.db as unknown as PostgresAdapter;
  const transaction = await req.transactionID;
  return (transaction ? base.sessions[transaction]?.db : undefined) ?? base.drizzle;
}

const contenu = (jeton: string) => JSON.parse(Buffer.from(jeton.split(".")[1] ?? "", "base64url").toString()) as { id: number; sid?: string } & Record<string, unknown>;

/** Après une connexion ou un renouvellement : 90 jours sur un appareil de confiance, 12 heures ailleurs. */
export const reglerDuree: CollectionAfterOperationHook = async ({ operation, req, result }) => {
  const nom = operation as string;
  if (nom !== "login" && nom !== "refresh" && nom !== "resetPassword") return result;
  const recu = result as unknown as Resultat;
  const jeton = recu.token ?? recu.refreshedToken;
  if (!jeton) return result;
  const champs = contenu(jeton);
  delete champs.iat;
  delete champs.exp;
  const base = await sgbd(req);

  let confiance = false;
  if (nom === "login" && req.data?.confiance === true && champs.sid) {
    await base.execute(sql`
      insert into espace.appareils (session, compte_id, nom) values (${champs.sid}, ${champs.id}, ${nomAppareil(req.headers.get("user-agent"))})`);
    // Déconnectés, retirés ou jamais revenus : plus rien à garder.
    await base.execute(sql`
      delete from espace.appareils a where a.compte_id = ${champs.id} and not exists (select 1 from cms.comptes_sessions s where s.id = a.session and s.expires_at > now())`);
    confiance = true;
  } else if (nom === "refresh" && champs.sid) {
    const { rows } = await base.execute(sql`update espace.appareils set vu_le = now() where session = ${champs.sid} and compte_id = ${champs.id} returning session`);
    confiance = rows.length > 0;
  }
  if (confiance) return result;

  const { exp, token } = await jwtSign({ fieldsToSign: champs, secret: req.payload.secret, tokenExpiration: DUREE_COURTE });
  return { ...recu, ...(recu.exp ? { exp } : {}), ...(recu.token ? { token } : { refreshedToken: token }) } as unknown as typeof result;
};

/** `utilisateur` : celui de la requête, où Payload range le numéro de sa session. */
export async function listerAppareils(payload: Payload, utilisateur: { id: number | string; _sid?: string }): Promise<Appareil[]> {
  const { rows } = await (payload.db as unknown as PostgresAdapter).drizzle.execute(sql`
    select a.session, a.nom, a.cree_le as depuis, a.vu_le as vu, a.session = ${utilisateur._sid ?? ""} as ici
    from espace.appareils a join cms.comptes_sessions s on s.id = a.session and s._parent_id = a.compte_id
    where a.compte_id = ${utilisateur.id} and s.expires_at > now() order by ici desc, a.vu_le desc`);
  return rows as Appareil[];
}

export const reglagesAppareils: Endpoint[] = [
  {
    path: "/appareils/retirer",
    method: "post",
    handler: async (req) => {
      if (!req.user) throw new APIError(MESSAGES.reconnecter, 401, null, true);
      const { session } = ((await req.json?.().catch(() => undefined)) ?? {}) as { session?: unknown };
      if (typeof session !== "string") throw new APIError(MESSAGES.recommencer, 400, null, true);
      const base = await sgbd(req);
      // Sans sa session, le jeton de l'appareil ne vaut plus rien, tout de suite.
      await base.execute(sql`delete from cms.comptes_sessions where id = ${session} and _parent_id = ${req.user.id}`);
      await base.execute(sql`delete from espace.appareils where session = ${session} and compte_id = ${req.user.id}`);
      return Response.json({ fait: true }, { headers: { "Cache-Control": "no-store" } });
    },
  },
];
