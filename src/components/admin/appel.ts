import { MESSAGES } from "@/content/admin/acces";

type Refus = { message: string; etape?: string; champs: Partial<Record<string, string>> };
export type Reponse<T> = { ok: true; corps: T } | ({ ok: false } & Refus);

type ErreurPayload = { message?: string; data?: { etape?: string; errors?: { path?: string; message?: string }[] } | null };

/** Appelle l'API de Payload et rend ses erreurs prêtes à placer sous le bon champ. */
export async function appeler<T = unknown>(chemin: string, corps: object = {}, methode = "POST"): Promise<Reponse<T>> {
  try {
    const reponse = await fetch(`/api/comptes${chemin}`, {
      method: methode,
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", "Accept-Language": "fr" },
      body: JSON.stringify(corps),
    });
    const recu = (await reponse.json()) as T & { errors?: ErreurPayload[] };
    if (reponse.ok) return { ok: true, corps: recu };
    const erreur = recu.errors?.[0];
    const champs = Object.fromEntries((erreur?.data?.errors ?? []).map((e) => [e.path ?? "", e.message]));
    return { ok: false, message: erreur?.message ?? MESSAGES.reseau, etape: erreur?.data?.etape, champs };
  } catch {
    return { ok: false, message: MESSAGES.reseau, champs: {} };
  }
}
