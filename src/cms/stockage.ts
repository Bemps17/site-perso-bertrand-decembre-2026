/** Images du site : stockage Neon, dans le même projet que la base (compatible S3). */
export const SEAU = "images";

export function adresseImage(fichier: string): string {
  return `${process.env.S3_ADRESSE}/${SEAU}/${encodeURIComponent(fichier)}`;
}
