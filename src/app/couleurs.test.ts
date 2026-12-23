import { readFileSync } from "node:fs";
import { expect, test } from "vitest";

const css = readFileSync(new URL("./design-system.css", import.meta.url), "utf8");

function luminance(nom: string): number {
  const hex = css.match(new RegExp(`--color-${nom}: #([0-9a-f]{6})`))?.[1];
  if (!hex) throw new Error(`Couleur absente : ${nom}`);
  const [r, v, b] = [0, 2, 4].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  }) as [number, number, number];
  return 0.2126 * r + 0.7152 * v + 0.0722 * b;
}

function contraste(a: string, b: string): number {
  const [clair, sombre] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number];
  return (clair + 0.05) / (sombre + 0.05);
}

test.each([
  ["lune", "nuit"],
  ["lune", "ombre"],
  ["brume", "nuit"],
  ["brume", "ombre"],
  ["nuit", "aube"],
])("%s sur %s atteint le contraste AA", (texte, fond) => {
  expect(contraste(texte, fond)).toBeGreaterThanOrEqual(4.5);
});
