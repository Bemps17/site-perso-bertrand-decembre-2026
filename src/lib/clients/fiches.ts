import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { effacer } from "@/lib/espace/depot";
import { aMidi, echeanceDans, etapeApres, jourDe, pourLaBase, type Fiche } from "./regles";
import type { Contact, Etape, Metier, Origine, SorteEchange } from "./valeurs";

export type Client = {
  id: number;
  nom: string;
  interlocuteur: string | null;
  telephone: string | null;
  email: string | null;
  site: string | null;
  adresse: string | null;
  codePostal: string | null;
  ville: string | null;
  siret: string | null;
  metier: Metier | null;
  notes: string | null;
  etape: Etape;
  action: string | null;
  actionLe: Date | null;
  origine: Origine;
  origineDetail: string | null;
  nePlusContacter: Date | null;
  dernierEchange: Date;
  creeLe: Date;
  aEffacer: boolean;
};
export type Echange = { id: number; sorte: SorteEchange; texte: string | null; le: Date };

const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

/** Même promesse que pour les demandes : un an après le dernier échange. Un client gagné ou facturé, ou une personne à ne plus contacter, se garde. */
const SANS_FACTURE = `not exists (select 1 from cms.documents d where d.client_id = c.id
  and ((d.sorte <> 'devis' and d.numero is not null) or exists (select 1 from cms.signatures s where s.document_id = d.id)))`;
const A_EFFACER = `(c.etape <> 'gagne' and ${SANS_FACTURE} and c.ne_plus_contacter is null and c.dernier_echange < now() - interval '11 months')`;
const A_FAIRE = "(c.ne_plus_contacter is null and c.action_le < ((now() at time zone 'Europe/Paris')::date + 1) at time zone 'Europe/Paris')";
const COLONNES = `c.id, c.nom, c.interlocuteur, c.telephone, c.email, c.site, c.adresse, c.code_postal as "codePostal", c.ville, c.siret, c.metier, c.notes,
  c.etape, c.action, c.action_le as "actionLe", c.origine, c.origine_detail as "origineDetail", c.ne_plus_contacter as "nePlusContacter",
  c.dernier_echange as "dernierEchange", c.created_at as "creeLe", ${A_EFFACER} as "aEffacer"`;

export const ONGLETS = ["a-faire", "prospects", "clients", "a-effacer"] as const;
export type Onglet = (typeof ONGLETS)[number];
const FILTRES: Record<Onglet, string> = { "a-faire": A_FAIRE, prospects: "c.etape <> 'gagne'", clients: "c.etape = 'gagne'", "a-effacer": A_EFFACER };
const ORDRES: Record<Onglet, string> = {
  "a-faire": "c.action_le, c.nom",
  prospects: "c.ne_plus_contacter is not null, c.etape = 'perdu', c.action_le nulls last, c.dernier_echange desc, c.nom",
  clients: "c.nom",
  "a-effacer": "c.dernier_echange",
};

export const PAR_PAGE = 50;
export type Tri = { onglet: Onglet; etape?: Etape; metier?: Metier; recherche?: string; page?: number };

/** Sans accents ni majuscules : « cafe » trouve « Café ». */
const SANS_ACCENT = (colonne: string) => `translate(lower(${colonne}), 'àâäéèêëîïôöùûüç', 'aaaeeeeiioouuuc')`;
const cherchable = (texte: string) => texte.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[\\%_]/g, "\\$&");

function condition({ onglet, etape, metier, recherche }: Tri): { sql: string; valeurs: unknown[] } {
  const valeurs: unknown[] = [];
  const parts = [FILTRES[onglet]];
  const poser = (v: unknown) => `$${valeurs.push(v)}`;
  if (etape && onglet === "prospects") parts.push(`c.etape = ${poser(etape)}`);
  if (metier) parts.push(`c.metier = ${poser(metier)}`);
  if (recherche) {
    const texte = poser(`%${cherchable(recherche)}%`);
    const ou = ["c.nom", "c.interlocuteur", "c.ville", "c.email", "c.siret"].map((c) => `${SANS_ACCENT(c)} like ${texte}`);
    const numero = recherche.replace(/[\s.\-()]/g, "").replace(/^(0|\+33)/, "");
    if (/^\d{4,}$/.test(numero)) ou.push(`c.telephone like ${poser(`%${numero}%`)}`);
    parts.push(`(${ou.join(" or ")})`);
  }
  return { sql: parts.join(" and "), valeurs };
}

export async function listerClients(payload: Payload, tri: Tri): Promise<{ clients: Client[]; total: number }> {
  const { sql, valeurs } = condition(tri);
  const debut = (Math.max(1, tri.page ?? 1) - 1) * PAR_PAGE;
  const [liste, total] = await Promise.all([
    base(payload).query<Client>(`select ${COLONNES} from cms.clients c where ${sql} order by ${ORDRES[tri.onglet]}, c.id limit ${PAR_PAGE} offset ${debut}`, valeurs),
    base(payload).query<{ total: number }>(`select count(*)::int as total from cms.clients c where ${sql}`, valeurs),
  ]);
  return { clients: liste.rows, total: total.rows[0]!.total };
}

export type Comptes = { aFaire: number; aEffacer: number; etapes: Partial<Record<Etape, number>> };

export async function compterClients(payload: Payload): Promise<Comptes> {
  const { rows } = await base(payload).query<{ etape: Etape; n: number; faire: number; effacer: number }>(
    `select c.etape, count(*)::int as n, count(*) filter (where ${A_FAIRE})::int as faire, count(*) filter (where ${A_EFFACER})::int as effacer from cms.clients c group by 1`,
  );
  const somme = (cle: "faire" | "effacer") => rows.reduce((s, r) => s + r[cle], 0);
  return { aFaire: somme("faire"), aEffacer: somme("effacer"), etapes: Object.fromEntries(rows.map((r) => [r.etape, r.n])) };
}

export async function tousLesClients(payload: Payload): Promise<Client[]> {
  return (await base(payload).query<Client>(`select ${COLONNES} from cms.clients c order by c.nom, c.id`)).rows;
}

export async function lireClient(payload: Payload, id: number): Promise<{ client: Client; echanges: Echange[] } | null> {
  const [client, echanges] = await Promise.all([
    base(payload).query<Client>(`select ${COLONNES} from cms.clients c where c.id = $1`, [id]),
    base(payload).query<Echange>("select id, sorte, texte, le from cms.echanges where client_id = $1 order by le desc, id desc limit 200", [id]),
  ]);
  return client.rows[0] ? { client: client.rows[0], echanges: echanges.rows } : null;
}

/** Une même personne ne doit pas avoir deux fiches : le SIRET, le téléphone ou l'e-mail la reconnaissent. */
export async function trouverDouble(payload: Payload, fiche: Pick<Fiche, "siret" | "telephone" | "email">, sauf = 0): Promise<{ id: number; nom: string } | null> {
  const { rows } = await base(payload).query<{ id: number; nom: string }>(
    "select id, nom from cms.clients where id <> $4 and (siret = $1 or telephone = $2 or email = $3) order by siret = $1 desc nulls last, id limit 1",
    [fiche.siret ?? null, fiche.telephone ?? null, fiche.email ?? null, sauf],
  );
  return rows[0] ?? null;
}

type Suite = { action: string | null; actionLe: string | null };
type Plus = { origine: Origine; origineDetail?: string; naf?: string | null; etape?: Etape; dernierEchange?: string } & Partial<Suite>;

export async function creerClient(payload: Payload, fiche: Fiche, plus: Plus): Promise<number> {
  const { id } = await payload.create({ collection: "clients", data: { etape: "a-contacter", dernierEchange: new Date().toISOString(), ...pourLaBase(fiche), ...plus } });
  return id;
}

export async function modifierClient(payload: Payload, id: number, fiche: Fiche): Promise<void> {
  await payload.update({ collection: "clients", id, data: pourLaBase(fiche) });
}

const inscrire = (payload: Payload, client: number, sorte: SorteEchange, texte?: string | null) =>
  payload.create({ collection: "echanges", data: { client, sorte, texte: texte || null, le: new Date().toISOString() } });

/** Garde la trace d'un devis ou d'une facture. C'est aussi un échange : le délai d'un an repart. */
export async function tracer(payload: Payload, id: number, texte: string): Promise<void> {
  await inscrire(payload, id, "document", texte);
  await payload.update({ collection: "clients", id, data: { dernierEchange: new Date().toISOString() } });
}

export async function noterEchange(payload: Payload, id: number, contact: Contact, texte: string | undefined, suite?: Suite): Promise<void> {
  const avant = await payload.findByID({ collection: "clients", id, depth: 0 });
  await inscrire(payload, id, contact, texte);
  const etape = etapeApres(avant.etape, contact);
  await payload.update({
    collection: "clients",
    id,
    data: {
      etape,
      ...(contact !== "note" && { dernierEchange: new Date().toISOString() }),
      ...suite,
    },
  });
}

export async function changerEtape(payload: Payload, id: number, etape: Etape, nomEtape: string): Promise<void> {
  const avant = await payload.findByID({ collection: "clients", id, depth: 0 });
  if (avant.etape === etape) return;
  // Un projet gagné ou perdu n'a plus besoin de sa relance.
  const finie = etape === "gagne" || etape === "perdu";
  await payload.update({ collection: "clients", id, data: { etape, ...(finie && { action: null, actionLe: null }) } });
  await inscrire(payload, id, "etape", nomEtape);
}

export async function fixerSuite(payload: Payload, id: number, suite: Suite): Promise<void> {
  await payload.update({ collection: "clients", id, data: suite });
}

export async function garderUnAn(payload: Payload, id: number): Promise<void> {
  await payload.update({ collection: "clients", id, data: { dernierEchange: new Date().toISOString() } });
}

export async function opposer(payload: Payload, id: number, oui: boolean): Promise<void> {
  await payload.update({
    collection: "clients",
    id,
    data: oui ? { nePlusContacter: new Date().toISOString(), action: null, actionLe: null } : { nePlusContacter: null },
  });
  await inscrire(payload, id, "opposition", oui ? null : "Levé");
}

/** Une facture se garde dix ans, un devis signé sert de preuve : la fiche de leur client reste avec eux. */
export async function supprimerClient(payload: Payload, id: number): Promise<void> {
  const { rows } = await base(payload).query(`select 1 from cms.clients c where c.id = $1 and ${SANS_FACTURE}`, [id]);
  if (rows.length === 0) return;
  // Ses fichiers sont rangés hors de la base : il faut noter leurs clés avant qu'elle les oublie.
  const { rows: fichiers } = await base(payload).query<{ cle: string }>("select cle from cms.fichiers where client_id = $1", [id]);
  await payload.delete({ collection: "clients", id });
  await effacer(fichiers.map((f) => f.cle));
}

/** Les fiches déjà créées, pour les demandes affichées : « devis-12 » → numéro de fiche. */
export async function fichesDesDemandes(payload: Payload, demandes: string[]): Promise<Map<string, number>> {
  if (demandes.length === 0) return new Map();
  const { rows } = await base(payload).query<{ demande: string; client: number }>("select demande, client_id as client from cms.echanges where demande = any($1)", [demandes]);
  return new Map(rows.map((r) => [r.demande, r.client]));
}

export type DemandeRecue = { cle: string; creeLe: Date; traitee: boolean; texte: string; fiche: Fiche; action: string };

/** Une demande du site devient une fiche, ou rejoint celle de la personne si elle existe déjà. */
export async function ficheDepuisDemande(payload: Payload, d: DemandeRecue): Promise<number> {
  const deja = (await fichesDesDemandes(payload, [d.cle])).get(d.cle);
  if (deja) return deja;
  const connu = await trouverDouble(payload, d.fiche);
  const suite = d.traitee ? {} : { action: d.action, actionLe: echeanceDans("aujourd-hui") };
  const id =
    connu?.id ??
    (await creerClient(payload, d.fiche, { origine: "site", etape: d.traitee ? "contacte" : "a-contacter", dernierEchange: d.creeLe.toISOString(), ...suite }));
  await payload.create({ collection: "echanges", data: { client: id, sorte: "demande", texte: d.texte || null, le: d.creeLe.toISOString(), demande: d.cle } });
  // La personne vient d'écrire : elle veut une réponse, même si elle avait refusé d'être contactée.
  if (connu) await payload.update({ collection: "clients", id, data: { ...suite, nePlusContacter: null, dernierEchange: new Date().toISOString() } });
  return id;
}

export type Bilan = { ajoutees: number; doubles: number };

export async function ajouterPlusieurs(payload: Payload, fiches: { fiche: Fiche; naf?: string | null }[], origine: Origine, detail: string): Promise<Bilan> {
  const bilan = { ajoutees: 0, doubles: 0 };
  for (const { fiche, naf } of fiches) {
    if (await trouverDouble(payload, fiche)) bilan.doubles++;
    else {
      await creerClient(payload, fiche, { origine, origineDetail: `${detail}, ${jourDe(new Date())}`, naf: naf ?? null });
      bilan.ajoutees++;
    }
  }
  return bilan;
}

export async function siretsConnus(payload: Payload, sirets: string[]): Promise<Set<string>> {
  const { rows } = await base(payload).query<{ siret: string }>("select siret from cms.clients where siret = any($1)", [sirets]);
  return new Set(rows.map((r) => r.siret));
}

export const suiteLe = (action: string, jour: string): Suite => ({ action, actionLe: aMidi(jour) });
