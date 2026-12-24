/** Images du site : stockage Neon, dans le même projet que la base (compatible S3). */
export const SEAU = "images";

/** Une photo envoyée depuis le navigateur est rangée dans son propre dossier ; une photo importée, à la racine. */
export function adresseImage(fichier: string, dossier?: string | null): string {
  const chemin = [...(dossier ?? "").split("/").filter(Boolean), fichier].map(encodeURIComponent).join("/");
  return `${process.env.S3_ADRESSE}/${SEAU}/${chemin}`;
}

type FicheImage = { filename?: string | null; _objectKey?: string | null; sizes?: { vignette?: { filename?: string | null } } };

/** La petite image des listes et des champs de l'administration. */
export function vignetteAdmin({ doc }: { doc: Record<string, unknown> }): string | false {
  const { filename, _objectKey, sizes } = doc as FicheImage;
  const fichier = sizes?.vignette?.filename || filename;
  if (!fichier) return false;
  return process.env.S3_ADRESSE ? adresseImage(fichier, _objectKey) : `/api/images/file/${encodeURIComponent(fichier)}`;
}
