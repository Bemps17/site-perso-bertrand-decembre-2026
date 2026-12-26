import "server-only";
import type { Payload } from "payload";

/** Ce que l'IA a préparé et que Bertrand n'a pas encore publié : montré sur l'accueil de l'administration. */
const CASE = "ia-attente";
const MAX = 30;

export type Fiches = "realisations" | "articles";
export type Pages = "textes" | "a-propos" | "tarifs";
type Cible = { ou: Fiches; id: number } | { ou: Pages; id?: undefined };
export type EnAttente = Cible & { titre: string; le: string };

export const cheminAdmin = (c: Cible): string => (c.id ? `/admin/collections/${c.ou}/${c.id}` : `/admin/globals/${c.ou}`);
const meme = (a: Cible, b: Cible) => cheminAdmin(a) === cheminAdmin(b);

export async function noterAttente(payload: Payload, element: Cible & { titre: string }): Promise<void> {
  const liste = (await payload.kv.get<EnAttente[]>(CASE)) ?? [];
  await payload.kv.set(CASE, [{ ...element, le: new Date().toISOString() }, ...liste.filter((e) => !meme(e, element))].slice(0, MAX));
}

/** Publié ou supprimé, un élément sort de la liste. */
export async function lireAttente(payload: Payload): Promise<EnAttente[]> {
  const liste = (await payload.kv.get<EnAttente[]>(CASE)) ?? [];
  const etats = await Promise.all(
    liste.map(async (e) => {
      const doc = e.id
        ? await payload.findByID({ collection: e.ou, id: e.id, draft: true, depth: 0, disableErrors: true, select: { _status: true } })
        : await payload.findGlobal({ slug: e.ou as Pages, draft: true, depth: 0 });
      return doc?._status === "draft";
    }),
  );
  const reste = liste.filter((_, i) => etats[i]);
  if (reste.length < liste.length) await payload.kv.set(CASE, reste);
  return reste;
}
