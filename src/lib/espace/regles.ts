/** Limites de l'espace client, les mêmes à l'écran et sur le serveur. */
export const TAILLE_MAX = 15_000_000;
export const FICHIERS_MAX = 100;
export const MESSAGE_MAX = 4000;
/** Une invitation oubliée dans une conversation ne doit pas rester ouverte. */
export const INVITATION_JOURS = 7;
export const SESSION_JOURS = 30;

/** Les fichiers acceptés. Rien qui s'exécute ni ne s'affiche comme une page : ni HTML, ni SVG. */
const TYPES: Record<string, string> = {
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
  png: "image/png",
  webp: "image/webp",
  heic: "image/heic",
  pdf: "application/pdf",
  txt: "text/plain",
  csv: "text/csv",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xls: "application/vnd.ms-excel",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  odt: "application/vnd.oasis.opendocument.text",
  zip: "application/zip",
  mp4: "video/mp4",
  mov: "video/quicktime",
};
export const ACCEPTES = Object.keys(TYPES).map((e) => `.${e}`).join(",");

export type RefusFichier = "type" | "taille" | "vide";
export type FichierLu = { ok: true; nom: string; type: string } | { ok: false; raison: RefusFichier };

/** Le type vient de l'extension, jamais de ce qu'annonce le navigateur. */
export function lireFichier(nom: string, taille: number): FichierLu {
  const extension = /\.([a-z0-9]{2,4})$/i.exec(nom.trim())?.[1]?.toLowerCase() ?? "";
  const type = Object.hasOwn(TYPES, extension) ? TYPES[extension] : undefined;
  if (!type) return { ok: false, raison: "type" };
  if (!Number.isInteger(taille) || taille <= 0) return { ok: false, raison: "vide" };
  if (taille > TAILLE_MAX) return { ok: false, raison: "taille" };
  const base = nom
    .trim()
    .slice(0, nom.trim().lastIndexOf("."))
    .replace(/[\p{C}\\/:*?"<>|]/gu, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 140);
  return { ok: true, nom: `${base || "fichier"}.${extension}`, type };
}

/** « 1,2 Mo », « 340 Ko ». */
export const tailleLisible = (octets: number) =>
  octets >= 1_000_000 ? `${(octets / 1_000_000).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}\u00a0Mo` : `${Math.max(1, Math.round(octets / 1000))}\u00a0Ko`;

/** Le nom garde ses accents à l'enregistrement, avec une version simple pour les vieux navigateurs. */
export const enPieceJointe = (nom: string) =>
  `attachment; filename="${nom.normalize("NFD").replace(/[^\w .-]/g, "").trim() || "fichier"}"; filename*=UTF-8''${encodeURIComponent(nom).replace(/['()*]/g, (c) => `%${c.charCodeAt(0).toString(16)}`)}`;
