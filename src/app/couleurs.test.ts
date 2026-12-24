import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(new URL("./design-system.css", import.meta.url), "utf8");

const clair = css.slice(css.indexOf('html[data-mode="clair"]'));
const cameleon = readFileSync(new URL("./cameleon.css", import.meta.url), "utf8");
const sombre = css.slice(css.indexOf("@theme"));

function luminance(nom: string, source: string): number {
  const hex = (nom === "encre" ? sombre : source).match(new RegExp(`--color-${nom}: #([0-9a-f]{6})`))?.[1];
  if (!hex) throw new Error(`Couleur absente : ${nom}`);
  const [r, v, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(a: string, b: string, source: string): number {
  const [haut, bas] = [luminance(a, source), luminance(b, source)].sort((x, y) => y - x) as [number, number];
  return (haut + 0.05) / (bas + 0.05);
}

const paires = [
  ["lune", "nuit"],
  ["lune", "ombre"],
  ["brume", "nuit"],
  ["brume", "ombre"],
  ["aube", "nuit"],
  ["aube", "ombre"],
] as const;

test.each(paires)("sombre : %s sur %s atteint le contraste AA", (texte, fond) => {
  expect(contraste(texte, fond, sombre)).toBeGreaterThanOrEqual(4.5);
});
test.each(paires)("clair : %s sur %s atteint le contraste AA", (texte, fond) => {
  expect(contraste(texte, fond, clair)).toBeGreaterThanOrEqual(4.5);
});
test.each(paires)("caméléon : %s sur %s atteint le contraste AA", (texte, fond) => {
  expect(contraste(texte, fond, cameleon)).toBeGreaterThanOrEqual(4.5);
});
test("l'encre des boutons orange se lit", () => {
  expect(contraste("encre", "aube", sombre)).toBeGreaterThanOrEqual(4.5);
});
