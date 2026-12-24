import "server-only";
import type { Payload } from "payload";

/*
 * La clé Groq de Bertrand, saisie dans l'administration.
 * Chiffrée avec PAYLOAD_SECRET, qui reste hors de la base, et rangée dans `payload_kv` : cette table n'est pas
 * dans la sauvegarde, et le compte qui la fait ne peut pas la lire. La clé ne repart jamais vers le navigateur.
 */
const CASE = "cle-groq";
const ADRESSE = "https://api.groq.com/openai/v1";
/** Un modèle par étape : chacun a sa propre limite d'usage chez Groq. */
const REDIGE = "openai/gpt-oss-120b";
const CHERCHE = "openai/gpt-oss-20b";

export type Panne = "sans-cle" | "cle" | "limite" | "panne";
export class ErreurGroq extends Error {
  constructor(readonly raison: Panne, readonly attendre = 0) {
    super(`Groq : ${raison}`);
  }
}

const adresse = () => process.env.GROQ_ADRESSE || ADRESSE;

export const avoirCle = (payload: Payload): Promise<boolean> => payload.kv.has(CASE);
export const oublierCle = (payload: Payload): Promise<void> => payload.kv.delete(CASE);

async function lireCle(payload: Payload): Promise<string> {
  const range = (await payload.kv.get(CASE)) as { valeur?: string } | null;
  if (!range?.valeur) throw new ErreurGroq("sans-cle");
  return payload.decrypt(range.valeur);
}

async function appeler(cle: string, chemin: string, corps?: object, delai = 100_000): Promise<unknown> {
  let reponse: Response;
  try {
    reponse = await fetch(adresse() + chemin, {
      method: corps ? "POST" : "GET",
      headers: { Authorization: `Bearer ${cle}`, "Content-Type": "application/json" },
      body: corps && JSON.stringify(corps),
      signal: AbortSignal.timeout(delai),
      cache: "no-store",
    });
  } catch {
    throw new ErreurGroq("panne");
  }
  if (reponse.ok) return reponse.json();
  // Le message de Groq peut citer la demande : on ne garde que le numéro.
  console.error(`Groq ${chemin} : réponse ${reponse.status}`);
  if (reponse.status === 401 || reponse.status === 403) throw new ErreurGroq("cle");
  if (reponse.status === 429 || reponse.status === 413) throw new ErreurGroq("limite", Number(reponse.headers.get("retry-after")) || 0);
  throw new ErreurGroq("panne");
}

/** Essaie la clé avant de la garder : une faute de frappe se voit tout de suite. */
export async function garderCle(payload: Payload, cle: string): Promise<void> {
  await appeler(cle, "/models", undefined, 15_000);
  await payload.kv.set(CASE, { valeur: payload.encrypt(cle) });
}

function contenu(recu: unknown): string {
  const texte = (recu as { choices?: { message?: { content?: string } }[] }).choices?.[0]?.message?.content?.trim();
  if (!texte) throw new ErreurGroq("panne");
  return texte;
}

export async function chercherSurLeWeb(payload: Payload, demande: string): Promise<string> {
  return contenu(
    await appeler(await lireCle(payload), "/chat/completions", {
      model: CHERCHE, reasoning_effort: "low", max_completion_tokens: 2500,
      messages: [{ role: "user", content: demande }], tools: [{ type: "browser_search" }], tool_choice: "required",
    }),
  );
}

/** Rend un JSON qui suit le schéma. Attend une fois si la limite par minute est atteinte. */
export async function redigerJson(payload: Payload, systeme: string, demande: string, nom: string, schema: object): Promise<string> {
  const cle = await lireCle(payload);
  const envoyer = () =>
    appeler(cle, "/chat/completions", {
      model: REDIGE, reasoning_effort: "low", temperature: 0.5, max_completion_tokens: 4500,
      messages: [{ role: "system", content: systeme }, { role: "user", content: demande }],
      response_format: { type: "json_schema", json_schema: { name: nom, strict: true, schema } },
    });
  try {
    return contenu(await envoyer());
  } catch (erreur) {
    if (!(erreur instanceof ErreurGroq) || erreur.raison !== "limite" || !erreur.attendre || erreur.attendre > 60) throw erreur;
    await new Promise((r) => setTimeout(r, erreur.attendre * 1000));
    return contenu(await envoyer());
  }
}
