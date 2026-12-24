import { revalidateTag } from "next/cache";
import type { CollectionAfterChangeHook, CollectionAfterDeleteHook, GlobalAfterChangeHook } from "payload";

/** Étiquettes des contenus gardés en mémoire par le site. */
export const ETIQUETTES = { realisations: "realisations", textes: "textes", aPropos: "a-propos", tarifs: "tarifs", articles: "articles", avis: "avis" } as const;
type Etiquette = (typeof ETIQUETTES)[keyof typeof ETIQUETTES];

/** Met le site à jour dès l'enregistrement. Sans effet dans un script, où Next.js ne tourne pas. */
export function actualiser(etiquette: Etiquette) {
  try {
    revalidateTag(etiquette, { expire: 0 });
  } catch {
    // Hors de Next.js (import, migration) : il n'y a pas de page à rafraîchir.
  }
}

export const apresCollection =
  (...etiquettes: Etiquette[]): CollectionAfterChangeHook =>
  ({ doc }) => {
    etiquettes.forEach(actualiser);
    return doc;
  };

export const apresSuppression =
  (...etiquettes: Etiquette[]): CollectionAfterDeleteHook =>
  ({ doc }) => {
    etiquettes.forEach(actualiser);
    return doc;
  };

export const apresGlobal =
  (etiquette: Etiquette): GlobalAfterChangeHook =>
  ({ doc }) => {
    actualiser(etiquette);
    return doc;
  };
