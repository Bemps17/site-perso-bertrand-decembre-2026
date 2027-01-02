import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import { CATALOGUE } from "@/content/besoins/catalogue";
import { jourDe } from "@/lib/clients/regles";
import type { AExporter } from "./export";
import type { Releves } from "./comparatif";
import { recommander, type Resultat } from "./moteur";
import { appliquer, type Prix } from "./prix";
import { propositionDeDepart, type Proposition } from "./proposition";
import { VIDE } from "./saisie";
import type { Catalogue, Question, Reponses } from "./valeurs";

export type Statut = "brouillon" | "envoye" | "en-cours" | "termine" | "a-etudier" | "validee";
export type Besoin = {
  id: number;
  client: number;
  nomClient: string;
  telephone: string | null;
  email: string | null;
  devis: number | null;
  reference: string;
  statut: Statut;
  reponses: Reponses;
  question: Question;
  resultat: Resultat | null;
  proposition: Proposition | null;
  notes: string;
  modifieLe: Date;
  calculeLe: Date | null;
  valideLe: Date | null;
};
export type Apercu = Pick<Besoin, "id" | "client" | "nomClient" | "reference" | "statut" | "modifieLe"> & { /** Un lien personnel marche encore. */ enLien: boolean };

const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;
const APERCU = `b.id, b.client_id as client, c.nom as "nomClient", b.reference, b.statut, b.modifie_le as "modifieLe",
  exists (select 1 from espace.besoins_liens l where l.besoin_id = b.id and l.fin > now()) as "enLien"`;
const DEPUIS = "from cms.besoins b join cms.clients c on c.id = b.client_id";

export const listerBesoins = async (payload: Payload) => (await base(payload).query<Apercu>(`select ${APERCU} ${DEPUIS} order by b.modifie_le desc limit 200`)).rows;
export const besoinsDuClient = async (payload: Payload, client: number) => (await base(payload).query<Apercu>(`select ${APERCU} ${DEPUIS} where b.client_id = $1 order by b.id desc`, [client])).rows;

export async function lireBesoin(payload: Payload, id: number): Promise<Besoin | null> {
  const { rows } = await base(payload).query<Besoin>(
    `select ${APERCU}, c.telephone, c.email, b.devis_id as devis, b.reponses, b.question, b.resultat, b.proposition, b.notes, b.calcule_le as "calculeLe", b.valide_le as "valideLe" ${DEPUIS} where b.id = $1`,
    [id],
  );
  return rows[0] ? { ...rows[0], reponses: { ...VIDE, ...rows[0].reponses } } : null;
}

/** Le numéro et le questionnaire naissent ensemble : si l'un échoue, l'autre n'existe pas. */
export async function creerBesoin(payload: Payload, client: number): Promise<number> {
  const annee = jourDe(new Date()).slice(0, 4);
  const { rows } = await base(payload).query<{ id: number }>(
    `with n as (insert into cms.compteurs as c (cle, valeur) values ('besoins-' || $2::text, 1) on conflict (cle) do update set valeur = c.valeur + 1 returning valeur::text as v)
    insert into cms.besoins (client_id, reference) select $1, 'B-' || $2::text || '-' || lpad(v, greatest(3, length(v)), '0') from n returning id`,
    [client, annee],
  );
  return rows[0]!.id;
}

/**
 * Une réponse changée efface le résultat : il ne correspondrait plus. Faux si la proposition est validée, ou le questionnaire supprimé.
 * `duClient` : par son lien, il ne touche plus à un questionnaire terminé, sinon il effacerait la proposition de Bertrand.
 */
export async function enregistrerReponses(payload: Payload, id: number, reponses: Reponses, question: Question, duClient = false): Promise<boolean> {
  const { rows } = await base(payload).query(
    `update cms.besoins set question = $3, modifie_le = now(), reponses = $2::jsonb,
      statut = case when reponses = $2::jsonb then statut else 'en-cours' end,
      resultat = case when reponses = $2::jsonb then resultat end,
      proposition = case when reponses = $2::jsonb then proposition end,
      calcule_le = case when reponses = $2::jsonb then calcule_le end
    where id = $1 and statut <> 'validee' and (not $4::boolean or resultat is null) returning id`,
    [id, JSON.stringify(reponses), question, duClient],
  );
  return rows.length > 0;
}

/** Calcule le projet avec les prix du jour, et les garde avec lui. Sans `refaire`, un résultat déjà là ne bouge pas. */
export async function calculer(payload: Payload, id: number, refaire = false): Promise<void> {
  const besoin = await lireBesoin(payload, id);
  if (!besoin || besoin.statut === "validee" || (besoin.resultat && !refaire)) return;
  const resultat = recommander(besoin.reponses, await lireCatalogue(payload));
  // Si une réponse a changé pendant le calcul, ce résultat n'est plus le bon : il n'est pas écrit.
  await base(payload).query(
    `update cms.besoins set resultat = $2, proposition = $3, statut = $4, calcule_le = now(), modifie_le = now() where id = $1 and statut <> 'validee' and $6::jsonb || reponses = $5::jsonb`,
    [id, JSON.stringify(resultat), JSON.stringify(propositionDeDepart(resultat)), resultat.statut === "a-etudier" ? "a-etudier" : "termine", JSON.stringify(besoin.reponses), JSON.stringify(VIDE)],
  );
}

export async function garderProposition(payload: Payload, id: number, proposition: Proposition, valider: boolean): Promise<boolean> {
  const { rows } = await base(payload).query(
    `update cms.besoins set proposition = $2, modifie_le = now(), statut = case when $3 then 'validee' else statut end, valide_le = case when $3 then now() end
    where id = $1 and statut in ('termine', 'a-etudier') returning id`,
    [id, JSON.stringify(proposition), valider],
  );
  return rows.length > 0;
}

export async function rouvrir(payload: Payload, id: number): Promise<void> {
  await base(payload).query(
    `update cms.besoins set statut = case when resultat->>'statut' = 'a-etudier' then 'a-etudier' else 'termine' end, valide_le = null, modifie_le = now() where id = $1 and statut = 'validee'`,
    [id],
  );
}

export async function garderNotes(payload: Payload, id: number, notes: string): Promise<void> {
  await base(payload).query("update cms.besoins set notes = $2, modifie_le = now() where id = $1", [id, notes]);
}

/** Seulement un devis de ce même client. */
export async function lierDevis(payload: Payload, id: number, devis: number | null): Promise<void> {
  await base(payload).query(
    `update cms.besoins b set devis_id = $2, modifie_le = now() where b.id = $1
      and ($2::int is null or exists (select 1 from cms.documents d where d.id = $2 and d.client_id = b.client_id and d.sorte = 'devis'))`,
    [id, devis],
  );
}

export async function supprimerBesoin(payload: Payload, id: number): Promise<void> {
  await base(payload).query("delete from cms.besoins where id = $1", [id]);
}

export async function lireCatalogue(payload: Payload): Promise<Catalogue> {
  const { rows } = await base(payload).query<{ prix: Prix }>("select prix from cms.besoins_prix where id = 1");
  return appliquer(CATALOGUE, rows[0]?.prix.lignes ? rows[0].prix : null);
}

/** Les prix du comparatif sont rangés à côté de ceux du catalogue : enregistrer les uns garde les autres. */
export async function lireReleves(payload: Payload): Promise<Releves> {
  const { rows } = await base(payload).query<{ releves: Releves | null }>("select prix->'comparatif' as releves from cms.besoins_prix where id = 1");
  return rows[0]?.releves ?? {};
}

export async function garderReleves(payload: Payload, releves: Releves): Promise<void> {
  await base(payload).query(
    "insert into cms.besoins_prix (id, prix) values (1, jsonb_build_object('comparatif', $1::jsonb)) on conflict (id) do update set prix = besoins_prix.prix || excluded.prix, modifie_le = now()",
    [JSON.stringify(releves)],
  );
}

/** Un questionnaire, ou tous ceux qui ont au moins une réponse. */
export async function besoinsAExporter(payload: Payload, id?: number): Promise<AExporter[]> {
  const { rows } = await base(payload).query<Omit<AExporter, "noms"> & { noms: (string | null)[] }>(
    `select b.reference, b.statut, b.reponses, b.resultat, b.proposition, b.modifie_le as "modifieLe", array[c.nom, c.interlocuteur] as noms
    ${DEPUIS} where case when $1::int is null then b.reponses <> '{}'::jsonb else b.id = $1 end order by b.id`,
    [id ?? null],
  );
  return rows.map((b) => ({ ...b, reponses: { ...VIDE, ...b.reponses }, noms: [...b.noms, ...(b.noms[1]?.split(/\s+/) ?? [])].filter((n) => n !== null) }));
}

export async function garderPrix(payload: Payload, prix: Prix): Promise<void> {
  await base(payload).query("insert into cms.besoins_prix (id, prix) values (1, $1) on conflict (id) do update set prix = besoins_prix.prix || excluded.prix, modifie_le = now()", [JSON.stringify(prix)]);
}
