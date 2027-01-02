import { QUESTION, REPONSE } from "@/content/besoins/questions";
import { QUESTIONS, type Question, type Reponses } from "./valeurs";

/** Un questionnaire neuf. Le budget n'a pas de case « vide » : sans réponse, il vaut « Je ne sais pas ». */
export const VIDE: Reponses = {
  but: [], existant: [], frequence: [], gestion: [], rdv: [], paiement: [], connexion: [], donnees: [],
  outils: { choix: [], texte: "" }, temps: { choix: [], texte: "" }, futur: { choix: [], texte: "" },
  budget: { creation: "ne-sait-pas", parMois: "ne-sait-pas" },
};

/** Ces réponses ne vont avec aucune autre : les cocher décoche le reste, et l'inverse. */
const SEULES: readonly string[] = ["rien", "aucune", "non", "ne-sait-pas"];
export function cocher<T extends string>(liste: readonly T[], valeur: T, coche: boolean): T[] {
  if (!coche) return liste.filter((v) => v !== valeur);
  return SEULES.includes(valeur) ? [valeur] : [...liste.filter((v) => !SEULES.includes(v) && v !== valeur), valeur];
}

/** Le nombre de produits ne se demande que pour un catalogue. */
export const questionsPosees = (r: Reponses): Question[] => QUESTIONS.filter((q) => q !== "produits" || r.paiement.includes("catalogue"));

const mots = (textes: Record<string, string>, valeurs: readonly string[]) => valeurs.map((v) => textes[v]).join(", ");

/** Une réponse en toutes lettres ; vide s'il n'y en a pas. */
export function enClair(r: Reponses, q: Question): string {
  if (q === "budget") return `Création : ${REPONSE.creation[r.budget.creation]}. Par mois : ${REPONSE.parMois[r.budget.parMois]}`;
  if (q === "produits") return r.produits ? [REPONSE.produits[r.produits.nombre], r.produits.stock && "stock à gérer", r.produits.livraison && "livraison à gérer"].filter(Boolean).join(", ") : "";
  if (q === "outils" || q === "temps" || q === "futur") return [mots(REPONSE[q], r[q].choix), r[q].texte.trim()].filter(Boolean).join(". ");
  return mots(REPONSE[q], r[q]);
}

export const sansReponse = (r: Reponses): string[] => questionsPosees(r).filter((q) => !enClair(r, q)).map((q) => QUESTION[q]);
