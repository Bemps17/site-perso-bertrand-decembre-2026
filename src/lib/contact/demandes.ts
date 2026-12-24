import "server-only";
import type { PostgresAdapter } from "@payloadcms/db-postgres";
import type { Payload } from "payload";
import type { Precisions } from "./precisions";
import type { Creneau, Echeance, TypeProjet } from "./valeurs";

export type Demande = {
  id: string;
  cree_le: Date;
  traite_le: Date | null;
  telephone: string | null;
  /** Un an après le dernier échange connu : la date promise sur la page Confidentialité. */
  effacer_avant: Date;
} & (
  | { sorte: "rappel"; creneau: Creneau | null }
  | { sorte: "devis"; nom: string; email: string | null; besoin: string; type_projet: TypeProjet; echeance: Echeance | null; precisions: Precisions }
);

const TABLES = { rappel: "public.rappels", devis: "public.devis" } as const;
export type Sorte = keyof typeof TABLES;

/**
 * Dernier échange connu du site : l'envoi de la demande, ou le dernier « C'est fait ».
 * Le rappel commence un mois avant la date promise, pour laisser le temps de le voir.
 */
const ECHANGE = "greatest(cree_le, traite_le)";
const LIMITE = `${ECHANGE} + interval '1 year' as effacer_avant`;
const COLONNES: Record<Sorte, string> = {
  rappel: `'rappel' as sorte, id, cree_le, traite_le, telephone, creneau, ${LIMITE}`,
  devis: `'devis' as sorte, id, cree_le, traite_le, telephone, nom, email, besoin, type_projet, echeance, precisions, ${LIMITE}`,
};
const BIENTOT = `${ECHANGE} < now() - interval '11 months'`;

/** Les demandes vivent hors de Payload : le formulaire marche même si l'administration est en panne. */
const base = (payload: Payload) => (payload.db as unknown as PostgresAdapter).pool;

export async function compterATraiter(payload: Payload): Promise<number> {
  const { rows } = await base(payload).query<{ total: number }>(
    `select (select count(*) from ${TABLES.rappel} where traite_le is null)::int
          + (select count(*) from ${TABLES.devis} where traite_le is null)::int as total`,
  );
  return rows[0]?.total ?? 0;
}

export const ETATS = ["a-traiter", "traitees", "a-effacer"] as const;
export type Etat = (typeof ETATS)[number];

/** À traiter et à effacer : la plus ancienne d'abord, c'est elle qui presse. Traitées : la plus récente d'abord. */
const FILTRES: Record<Etat, string> = {
  "a-traiter": "traite_le is null order by cree_le",
  traitees: "traite_le is not null order by traite_le desc",
  "a-effacer": `${BIENTOT} order by ${ECHANGE}`,
};

export async function listerDemandes(payload: Payload, etat: Etat, limite = 100): Promise<Demande[]> {
  const filtre = FILTRES[etat];
  const [rappels, devis] = await Promise.all([
    base(payload).query(`select ${COLONNES.rappel} from ${TABLES.rappel} where ${filtre} limit $1`, [limite]),
    base(payload).query(`select ${COLONNES.devis} from ${TABLES.devis} where ${filtre} limit $1`, [limite]),
  ]);
  const toutes = [...rappels.rows, ...devis.rows] as Demande[];
  return toutes
    .sort((a, b) => {
      if (etat === "traitees") return b.traite_le!.getTime() - a.traite_le!.getTime();
      if (etat === "a-effacer") return a.effacer_avant.getTime() - b.effacer_avant.getTime();
      return a.cree_le.getTime() - b.cree_le.getTime();
    })
    .slice(0, limite);
}

export async function lireDemande(payload: Payload, sorte: Sorte, id: string): Promise<Demande | undefined> {
  return (await base(payload).query(`select ${COLONNES[sorte]} from ${TABLES[sorte]} where id = $1`, [id])).rows[0] as Demande | undefined;
}

/** La dernière demande de devis d'un client. Effacée au bout d'un an, elle disparaît d'ici aussi. */
export async function derniereDemandeDeDevis(payload: Payload, client: number): Promise<(Demande & { sorte: "devis" }) | undefined> {
  const { rows } = await base(payload).query(
    `select ${COLONNES.devis} from ${TABLES.devis} where 'devis-' || id in (select demande from cms.echanges where client_id = $1) order by cree_le desc limit 1`,
    [client],
  );
  return rows[0] as (Demande & { sorte: "devis" }) | undefined;
}

export async function noterTraitee(payload: Payload, sorte: Sorte, id: string, traitee: boolean): Promise<void> {
  await base(payload).query(`update ${TABLES[sorte]} set traite_le = ${traitee ? "now()" : "null"} where id = $1`, [id]);
}

/** Une demande encore à traiter ne s'efface pas par erreur, sauf si elle arrive au bout de l'année. */
export async function supprimerDemande(payload: Payload, sorte: Sorte, id: string): Promise<void> {
  await base(payload).query(`delete from ${TABLES[sorte]} where id = $1 and (traite_le is not null or ${BIENTOT})`, [id]);
}
