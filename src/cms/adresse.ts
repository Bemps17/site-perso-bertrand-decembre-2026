/** « Coupe du Monde 2026 » devient « coupe-du-monde-2026 ». */
export function adresseDepuis(texte: string): string {
  const entiere = texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  if (entiere.length <= 60) return entiere;
  // Coupée entre deux mots.
  const debut = entiere.slice(0, 61);
  return debut.slice(0, debut.includes("-") ? debut.lastIndexOf("-") : 60);
}

/** Accepte un champ vide : c'est `required` qui le refuse, là où il faut. */
export const adresseWeb = (valeur: string | null | undefined): true | string =>
  !valeur || /^https:\/\/[^\s]+\.[^\s]+$/.test(valeur) || "L’adresse doit commencer par https://";

/** Comme `adresseWeb`, ou une page de ce site : « /charte ». */
export const adresseWebOuPage = (valeur?: string | null): string | true => (/^\/[^/\\]/.test(valeur ?? "") ? true : adresseWeb(valeur));
