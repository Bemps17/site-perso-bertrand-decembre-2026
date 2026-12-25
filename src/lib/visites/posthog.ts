import "server-only";
import type { Payload } from "payload";
import type { LigneRecue } from "./resume";

/*
 * Lit les visites dans PostHog avec la clé de Bertrand, en lecture seule.
 * La clé est rangée comme celle de Groq (`src/lib/redaction/groq.ts`) : chiffrée, hors sauvegarde, jamais renvoyée au navigateur.
 */
const CASE = "cle-posthog";
/** Le numéro du projet n'est pas un secret : il ne sert à rien sans la clé. */
const PROJET = 330332;
const MAXIMUM = 5000;

export type Panne = "sans-cle" | "cle" | "limite" | "panne";
export class ErreurPosthog extends Error {
  constructor(readonly raison: Panne) {
    super(`PostHog : ${raison}`);
  }
}

export const avoirCle = (payload: Payload): Promise<boolean> => payload.kv.has(CASE);
export const oublierCle = (payload: Payload): Promise<void> => payload.kv.delete(CASE);

async function demander(cle: string, sql: string, nom: string): Promise<unknown[]> {
  let reponse: Response;
  try {
    reponse = await fetch(`${process.env.POSTHOG_ADRESSE || "https://eu.posthog.com"}/api/projects/${PROJET}/query/`, {
      method: "POST",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: JSON.stringify({ query: { kind: "HogQLQuery", query: sql }, name: nom }),
      signal: AbortSignal.timeout(40_000),
      cache: "no-store",
    });
    if (reponse.ok) return ((await reponse.json()) as { results: unknown[] }).results;
  } catch {
    throw new ErreurPosthog("panne");
  }
  console.error(`PostHog ${nom} : réponse ${reponse.status}`);
  if ([401, 403, 404].includes(reponse.status)) throw new ErreurPosthog("cle");
  throw new ErreurPosthog(reponse.status === 429 ? "limite" : "panne");
}

/** Essaie la clé avant de la garder : une clé sans le bon droit se voit tout de suite. */
export async function garderCle(payload: Payload, cle: string): Promise<void> {
  await demander(cle, "SELECT 1", "essai-de-la-cle");
  await payload.kv.set(CASE, { valeur: payload.encrypt(cle) });
}

/** Une ligne par visite : PostHog refuse les requêtes qui recopient ses événements un par un. */
export async function lireVisites(payload: Payload, jours: number): Promise<{ lignes: LigneRecue[]; coupe: boolean }> {
  const range = (await payload.kv.get(CASE)) as { valeur?: string } | null;
  if (!range?.valeur) throw new ErreurPosthog("sans-cle");
  const lignes = (await demander(
    payload.decrypt(range.valeur),
    `SELECT properties.$session_id AS visite, any(distinct_id), min(timestamp) AS debut, dateDiff('second', min(timestamp), max(timestamp)),
      any(properties.ville), any(properties.pays), any(properties.$device_type),
      argMin(properties.$referring_domain, timestamp), argMin(properties.utm_source, timestamp),
      arraySlice(arraySort(x -> x.1, groupArray((timestamp, event, coalesce(properties.$pathname, '')))), 1, 80)
    FROM events
    WHERE timestamp > now() - INTERVAL ${Math.trunc(jours) + 1} DAY AND properties.site = 'decembre-2026'
      AND properties.$session_id IS NOT NULL AND event NOT IN ('$web_vitals', 'scene_niveau')
    GROUP BY visite ORDER BY debut DESC LIMIT ${MAXIMUM}`,
    "visites-administration",
  )) as LigneRecue[];
  return { lignes, coupe: lignes.length === MAXIMUM };
}
