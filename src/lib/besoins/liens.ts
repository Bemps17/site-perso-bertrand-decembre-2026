import "server-only";
import type { Payload } from "payload";
import { base, ouvrirPayload } from "@/lib/espace/base";
import { empreinte, nouveauJeton } from "@/lib/espace/secrets";
import { VIDE } from "./saisie";
import type { Question, Reponses } from "./valeurs";

/** Le lien personnel d'un questionnaire. Le jeton n'ouvre que lui : ni le client, ni ses devis, ni le projet calculé. */
export const LIEN_JOURS = 30;
export type Lien = { fin: Date | null; finiLe: Date | null };

export async function lireLien(payload: Payload, besoin: number): Promise<Lien | null> {
  const { rows } = await base(payload).query<Lien>(`select case when fin > now() then fin end as fin, fini_le as "finiLe" from espace.besoins_liens where besoin_id = $1`, [besoin]);
  return rows[0] ?? null;
}

/** Rend le jeton, une seule fois. Un nouveau lien éteint le précédent. Rien si le questionnaire est déjà terminé. */
export async function nouveauLien(payload: Payload, besoin: number): Promise<string | null> {
  const jeton = nouveauJeton();
  const { rows } = await base(payload).query(
    `with b as (update cms.besoins set statut = case when statut = 'brouillon' then 'envoye' else statut end, modifie_le = now() where id = $1 and resultat is null returning id)
    insert into espace.besoins_liens (besoin_id, empreinte, fin) select id, $2, now() + $3 * interval '1 day' from b
    on conflict (besoin_id) do update set empreinte = excluded.empreinte, fin = excluded.fin, cree_le = now(), fini_le = null, lu_le = null returning besoin_id`,
    [besoin, empreinte(jeton), LIEN_JOURS],
  );
  return rows.length > 0 ? jeton : null;
}

export const eteindreLien = (payload: Payload, besoin: number) => base(payload).query("update espace.besoins_liens set empreinte = null, fin = null where besoin_id = $1", [besoin]);

/** Ce que le client a le droit de lire, et rien d'autre : `fini` dit qu'un projet existe, sans le montrer. */
export type QuestionnaireOuvert = { id: number; reponses: Reponses; question: Question; commence: boolean; fini: boolean };

export async function ouvrirLien(jeton: unknown): Promise<QuestionnaireOuvert | null> {
  if (typeof jeton !== "string" || !/^[\w-]{43}$/.test(jeton)) return null;
  const { rows } = await base(await ouvrirPayload()).query<QuestionnaireOuvert>(
    `select b.id, b.reponses, b.question, b.reponses <> '{}'::jsonb as commence, b.resultat is not null as fini
    from espace.besoins_liens l join cms.besoins b on b.id = l.besoin_id where l.empreinte = $1 and l.fin > now()`,
    [empreinte(jeton)],
  );
  return rows[0] ? { ...rows[0], reponses: { ...VIDE, ...rows[0].reponses } } : null;
}

/** Terminer compte comme un échange : la fiche du client ne s'efface pas un an après l'appel, mais un an après ceci. */
export async function marquerFini(payload: Payload, besoin: number): Promise<void> {
  await base(payload).query(
    `with l as (update espace.besoins_liens set fini_le = now(), lu_le = null where besoin_id = $1 and exists (select 1 from cms.besoins where id = $1 and resultat is not null) returning besoin_id)
    update cms.clients c set dernier_echange = now() from l join cms.besoins b on b.id = l.besoin_id where c.id = b.client_id`,
    [besoin],
  );
}

export const marquerVu = (payload: Payload, besoin: number) => base(payload).query("update espace.besoins_liens set lu_le = now() where besoin_id = $1 and fini_le is not null and lu_le is null", [besoin]);

/** Les questionnaires finis par le client, que Bertrand n'a pas encore ouverts. */
export const lireRemplis = async (payload: Payload) =>
  (await base(payload).query<{ id: number; nom: string }>(
    "select b.id, c.nom from espace.besoins_liens l join cms.besoins b on b.id = l.besoin_id join cms.clients c on c.id = b.client_id where l.fini_le is not null and l.lu_le is null order by l.fini_le desc limit 5",
  )).rows;
