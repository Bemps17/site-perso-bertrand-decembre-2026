import { COMPARATIF, type Famille } from "@/content/besoins/comparatif";
import type { Resultat } from "./moteur";
import { projetsDe } from "./proposition";
import { vraiJour } from "./prix";

/** Le prix que Bertrand a lu sur la page officielle, en toutes lettres (« 7 € HT par mois »), et le jour où il l'a lu. */
export type Releve = { prix: string; le: string };
export type Releves = Record<string, Releve>;
const CLES = COMPARATIF.flatMap((f) => f.fournisseurs.map((x) => x.cle));
export const PRIX_MAX = 120;

/** Les familles utiles à ce projet. Ce qui est trop vieux se relit : un prix a besoin de sa date. */
export function famillesPour(r: Resultat): Famille[] {
  const codes = new Set(projetsDe(r).flatMap((p) => [p.solution, ...p.options]));
  return COMPARATIF.filter((f) => f.pour.some((c) => codes.has(c)));
}

/** Un prix sans date, ou l'inverse, est refusé. Rend le nom des champs à corriger. */
export function lireReleves(champs: Record<string, string>, aujourdhui: string): { releves: Releves } | { fautes: string[] } {
  const fautes: string[] = [];
  const releves: Releves = {};
  for (const cle of CLES) {
    const prix = (champs[`${cle}.prix`] ?? "").trim().slice(0, PRIX_MAX);
    const le = (champs[`${cle}.le`] ?? "").trim();
    if (!prix && !le) continue;
    if (!prix) fautes.push(`${cle}.prix`);
    if (!vraiJour(le) || le > aujourdhui) fautes.push(`${cle}.le`);
    releves[cle] = { prix, le };
  }
  return fautes.length > 0 ? { fautes } : { releves };
}
