import { existsSync } from "node:fs";
import { expect, test } from "vitest";
import { vedettes } from "@/content/realisations";
import * as accueil from ".";
import { metiers } from "./metiers";

function mots(valeur: unknown): number {
  if (typeof valeur === "string") return valeur.split(/\s+/).filter((m) => /[\p{L}\d]/u.test(m)).length;
  return Object.values(valeur as object).reduce<number>((total, v) => total + mots(v), 0);
}

test.each([
  ["premier écran", [accueil.premierEcran, accueil.arrivee.essayer], 30],
  ["réalisations", [accueil.travaux.titre, vedettes.map((r) => r.resume)], 60],
  ["offres", accueil.offres, 135],
  ["déroulé", accueil.deroule, 60],
  ["Bertrand", accueil.bertrand, 60],
  ["questions", { ...accueil.questions, tarifs: { ...accueil.questions.tarifs, surDevis: "" } }, 160],
  ["fin", accueil.fin, 25],
])("%s tient dans son plafond de mots", (_, textes, plafond) => {
  expect(mots(textes)).toBeLessThanOrEqual(plafond);
});

test.each(metiers.filter((m) => m.cle !== "autre").map((m) => m.cle))("le métier %s a son site d'exemple", (cle) => {
  expect(existsSync(`public/exemples/${cle}/index.html`)).toBe(true);
});
