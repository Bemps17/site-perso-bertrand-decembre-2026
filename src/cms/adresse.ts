/** « Coupe du Monde 2026 » devient « coupe-du-monde-2026 ». */
export function adresseDepuis(texte: string): string {
  return texte
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

/** Accepte un champ vide : c'est `required` qui le refuse, là où il faut. */
export const adresseWeb = (valeur: string | null | undefined): true | string =>
  !valeur || /^https:\/\/[^\s]+\.[^\s]+$/.test(valeur) || "L’adresse doit commencer par https://";
