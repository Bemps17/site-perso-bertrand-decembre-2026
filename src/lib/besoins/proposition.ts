import type { Projet, Resultat } from "./moteur";
import { PACK_PAR_MOIS } from "@/content/besoins/resultat";
import { montant } from "./prix";

/** Ce que Bertrand retient et corrige, à côté du résultat du moteur qui, lui, ne bouge pas. Prix en centimes ; null : « À chiffrer ». */
export type Proposition = { projets: { garde: boolean; nom: string; prix: number | null; texte: string }[] };
export const NOM_MAX = 200;
export const EXPLICATION_MAX = 3000;

/** Un prix n'est repris que s'il est certain : un seul tarif par ligne, fixé, et pas « dès ». */
function prixCertain(p: Projet): number | null {
  let somme = 0;
  for (const { choix } of p.tarifs) {
    const [seul, ...autres] = choix;
    if (!seul || autres.length > 0 || seul.prix === null || seul.aPartirDe) return null;
    somme += seul.prix;
  }
  return somme;
}

/** Les étapes, puis l'alternative. Rien d'automatique : une ligne vide à écrire soi-même. */
export const projetsDe = (r: Resultat): Projet[] => [...r.etapes, ...(r.alternative ? [r.alternative] : [])];
export function propositionDeDepart(r: Resultat): Proposition {
  const projets = projetsDe(r).map((p, i) => ({ garde: i < r.etapes.length, nom: p.nom, prix: prixCertain(p), texte: p.explication.join(" ") }));
  // Le pack se coche à part : plus cher, c'est au client de le vouloir.
  if (r.pack && projets.length > 0) projets.push({ garde: false, nom: PACK_PAR_MOIS(r.pack.nom), prix: r.pack.parMois, texte: r.pack.inclus.join(" ") });
  return { projets: projets.length > 0 ? projets : [{ garde: true, nom: "", prix: null, texte: "" }] };
}

export type FauteProposition = "prix" | "nom" | "vide";
export function lireProposition(champs: Record<string, string>, nombre: number): { proposition: Proposition } | { faute: FauteProposition; champ?: string } {
  const projets: Proposition["projets"] = [];
  for (let i = 0; i < nombre; i++) {
    const prix = montant(champs[`${i}.prix`] ?? "");
    const garde = champs[`${i}.garde`] !== undefined;
    const nom = (champs[`${i}.nom`] ?? "").trim().slice(0, NOM_MAX);
    if (prix === undefined) return { faute: "prix", champ: `${i}.prix` };
    if (garde && !nom) return { faute: "nom", champ: `${i}.nom` };
    projets.push({ garde, nom, prix, texte: (champs[`${i}.texte`] ?? "").trim().slice(0, EXPLICATION_MAX) });
  }
  return projets.some((p) => p.garde) ? { proposition: { projets } } : { faute: "vide" };
}
