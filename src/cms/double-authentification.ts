import { type PostgresAdapter, sql } from "@payloadcms/db-postgres";
import { APIError, type CollectionBeforeLoginHook, type CollectionBeforeOperationHook, type Endpoint, type Field, type Payload, type PayloadRequest, ValidationError } from "payload";
import { renderSVG } from "uqr";
import { MESSAGES } from "../content/admin/acces";
import { adresseAppli, empreinteCode, nouveauSecret, nouveauxCodesDeSecours, pasDuCode } from "./codes";
import { reglesMotDePasse } from "./regles";

/*
 * Double authentification de l'administration.
 * Le contrôle est dans la connexion de Payload elle-même : aucun chemin (écran, API) ne donne de session sans le code.
 */
export const ESSAIS = 5;
export const BLOCAGE_MINUTES = 15;

const jamais = () => false;
const secret = { hidden: true, access: { create: jamais, read: jamais, update: jamais } } as const;

/** Jamais montrés ni modifiables par l'API : seules les fonctions de ce fichier y touchent. */
export const champsDouble: Field[] = [
  { name: "doubleActive", type: "checkbox", defaultValue: false, ...secret },
  { name: "doubleSecret", type: "text", ...secret },
  { name: "doubleAttente", type: "text", ...secret },
  { name: "doublePas", type: "number", ...secret },
  { name: "doubleCodes", type: "json", ...secret },
];

type Compte = { id: number; email: string; active: boolean; secret: string | null; attente: string | null; pas: number; codes: string[] };

const sgbd = (payload: Payload) => (payload.db as unknown as PostgresAdapter).drizzle;

async function lire(payload: Payload, ou: { id: number | string } | { email: string }): Promise<Compte | undefined> {
  const filtre = "id" in ou ? sql`id = ${ou.id}` : sql`email = ${ou.email}`;
  const { rows } = await sgbd(payload).execute(sql`
    select id, email, coalesce(double_active, false) as active, double_secret as secret, double_attente as attente,
           coalesce(double_pas, 0)::float8 as pas, coalesce(double_codes, '[]'::jsonb) as codes
    from cms.comptes where ${filtre} limit 1`);
  return rows[0] as Compte | undefined;
}

/**
 * Compte l'essai AVANT de regarder le code, en une seule instruction : cent essais lancés en même temps
 * ne valent pas mieux que cent essais à la suite. Même compteur que les mots de passe faux.
 */
async function essaiPermis(payload: Payload, id: number): Promise<boolean> {
  const { rows } = await sgbd(payload).execute(sql`
    update cms.comptes set
      login_attempts = case when lock_until <= now() then 1 else coalesce(login_attempts, 0) + 1 end,
      lock_until = case
        when lock_until <= now() then null
        when lock_until is null and coalesce(login_attempts, 0) + 1 > ${ESSAIS} then now() + make_interval(mins => ${BLOCAGE_MINUTES})
        else lock_until end
    where id = ${id} returning lock_until is null as permis`);
  return rows[0]?.permis === true;
}

const remettreAZero = (payload: Payload, id: number) => sgbd(payload).execute(sql`update cms.comptes set login_attempts = 0, lock_until = null where id = ${id}`);

/** Vérifie un code et le brûle : le même ne sert pas deux fois. */
async function consommer(payload: Payload, compte: Compte, saisie: string): Promise<boolean> {
  if (!compte.secret) return false;
  const code = saisie.replace(/\s/g, "");
  const pas = pasDuCode(payload.decrypt(compte.secret), code);
  if (pas !== undefined) {
    const { rows } = await sgbd(payload).execute(sql`
      update cms.comptes set double_pas = ${pas} where id = ${compte.id} and coalesce(double_pas, 0) < ${pas} returning id`);
    return rows.length > 0;
  }
  const empreinte = empreinteCode(code, payload.secret);
  const { rows } = await sgbd(payload).execute(sql`
    update cms.comptes set double_codes = double_codes - ${empreinte}::text where id = ${compte.id} and double_codes ? ${empreinte}::text returning id`);
  return rows.length > 0;
}

const refus = (message: string, etape?: "code") => new APIError(message, 401, etape ? { etape } : null, true);
const saisi = (valeur: unknown) => (typeof valeur === "string" && valeur.trim().length > 0 && valeur.length <= 20 ? valeur.trim() : undefined);

type Donnees = { email?: unknown; password?: unknown; nom?: unknown };
type Etat = { compte: number; valable: boolean };

/** Avant la connexion : contrôle du code, hors de la transaction de Payload pour que les essais ratés restent comptés. */
export const controlerCode: CollectionBeforeOperationHook = async ({ args, operation, req }) => {
  if (operation !== "login") return;
  delete req.context.double;
  const { email } = (args.data ?? {}) as Donnees;
  const code = saisi(req.data?.code);
  if (!code || typeof email !== "string") return;
  const compte = await lire(req.payload, { email: email.toLowerCase().trim() });
  if (!compte?.active) return;
  const valable = (await essaiPermis(req.payload, compte.id)) && (await consommer(req.payload, compte, code));
  req.context.double = { compte: compte.id, valable } satisfies Etat;
};

/** Mot de passe juste, session pas encore donnée : sans code valable, tout est annulé. Passe aussi par ici la remise à zéro du mot de passe. */
export const exigerCode: CollectionBeforeLoginHook = async ({ req, user }) => {
  // Par la transaction en cours : demander une seconde connexion à la base bloquerait tout quand plusieurs personnes se connectent.
  const compte = await req.payload.db.findOne<{ id: number; doubleActive?: boolean | null }>({ collection: "comptes", req, where: { id: { equals: user.id } } });
  if (compte && !compte.doubleActive) return;
  const etat = req.context.double as Etat | undefined;
  if (compte && etat?.valable && etat.compte === compte.id) return;
  throw refus(etat ? MESSAGES.codeFaux : MESSAGES.codeRequis, "code");
};

/** Le serveur applique les mêmes règles que l'écran, quel que soit le chemin. */
export const controlerMotDePasse: CollectionBeforeOperationHook = ({ args, operation, req }) => {
  if (operation !== "create" && operation !== "update" && operation !== "resetPassword") return;
  const { email, password, nom } = (args.data ?? {}) as Donnees;
  if (typeof password !== "string" || password === "") return;
  const texte = (v: unknown, defaut: unknown) => (typeof v === "string" ? v : typeof defaut === "string" ? defaut : "");
  const regles = reglesMotDePasse(password, texte(email, req.user?.email), texte(nom, req.user?.nom));
  if (regles.longueur && regles.original) return;
  throw new ValidationError({ collection: "comptes", errors: [{ path: "password", message: regles.longueur ? MESSAGES.tropCourant : MESSAGES.tropCourt }] });
};

/* ---------- Réglage, une fois connecté ---------- */

async function moi(req: PayloadRequest): Promise<Compte> {
  const compte = req.user ? await lire(req.payload, { id: req.user.id }) : undefined;
  if (!compte) throw new APIError(MESSAGES.reconnecter, 401, null, true);
  return compte;
}

async function codeRecu(req: PayloadRequest): Promise<string> {
  const corps: unknown = await req.json?.().catch(() => undefined);
  const code = saisi((corps as { code?: unknown } | undefined)?.code);
  if (!code) throw refus(MESSAGES.codeRequis, "code");
  return code;
}

const reponse = (corps: object) => Response.json(corps, { headers: { "Cache-Control": "no-store" } });

export const etatDouble = async (payload: Payload, id: number | string) => {
  const compte = await lire(payload, { id });
  return { active: compte?.active ?? false, codesRestants: compte?.codes.length ?? 0 };
};

export const reglagesDouble: Endpoint[] = [
  {
    path: "/double/preparer",
    method: "post",
    handler: async (req) => {
      const compte = await moi(req);
      if (compte.active) throw new APIError(MESSAGES.dejaActive, 409, null, true);
      const cle = nouveauSecret();
      await sgbd(req.payload).execute(sql`update cms.comptes set double_attente = ${req.payload.encrypt(cle)} where id = ${compte.id} and double_active is not true`);
      const adresse = adresseAppli(cle, compte.email);
      return reponse({ cle, adresse, qr: `data:image/svg+xml;base64,${Buffer.from(renderSVG(adresse, { border: 2 })).toString("base64")}` });
    },
  },
  {
    path: "/double/activer",
    method: "post",
    handler: async (req) => {
      const compte = await moi(req);
      const code = await codeRecu(req);
      if (compte.active || !compte.attente) throw new APIError(MESSAGES.recommencer, 409, null, true);
      if (!(await essaiPermis(req.payload, compte.id))) throw refus(MESSAGES.tropDEssais);
      const pas = pasDuCode(req.payload.decrypt(compte.attente), code.replace(/\s/g, ""));
      if (pas === undefined) throw refus(MESSAGES.codeFaux, "code");
      const codes = nouveauxCodesDeSecours();
      const empreintes = JSON.stringify(codes.map((c) => empreinteCode(c, req.payload.secret)));
      const { rows } = await sgbd(req.payload).execute(sql`
        update cms.comptes set double_active = true, double_secret = double_attente, double_attente = null, double_pas = ${pas},
          double_codes = ${empreintes}::jsonb, login_attempts = 0
        where id = ${compte.id} and double_attente = ${compte.attente} and double_active is not true returning id`);
      if (rows.length === 0) throw new APIError(MESSAGES.recommencer, 409, null, true);
      return reponse({ codes });
    },
  },
  {
    path: "/double/arreter",
    method: "post",
    handler: async (req) => {
      const compte = await moi(req);
      const code = await codeRecu(req);
      if (!compte.active) throw new APIError(MESSAGES.recommencer, 409, null, true);
      if (!(await essaiPermis(req.payload, compte.id))) throw refus(MESSAGES.tropDEssais);
      if (!(await consommer(req.payload, compte, code))) throw refus(MESSAGES.codeFaux, "code");
      await sgbd(req.payload).execute(sql`
        update cms.comptes set double_active = false, double_secret = null, double_attente = null, double_pas = null, double_codes = null where id = ${compte.id}`);
      await remettreAZero(req.payload, compte.id);
      return reponse({ fait: true });
    },
  },
];
