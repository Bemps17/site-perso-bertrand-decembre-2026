import { expect, test } from "vitest";
import { minutes, texteBrut, texteRiche, typo } from ".";
import { anciens } from "./anciens";
import { reecrits } from "./reecrits";
import { articles } from "./textes";

test("chaque article tient dans les longueurs de l'administration et cite ses sources", () => {
  for (const a of [...articles, ...reecrits]) {
    expect(a.titre.length, a.slug).toBeLessThanOrEqual(70);
    expect(a.chapo.length, a.slug).toBeLessThanOrEqual(220);
    expect(a.seo.titre.length, a.slug).toBeLessThanOrEqual(60);
    expect(a.seo.description.length, a.slug).toBeLessThanOrEqual(155);
    expect(a.sources.length, a.slug).toBeGreaterThan(0);
    expect(texteBrut(a.corps), a.slug).not.toMatch(/\[À |\]\(|—/);
  }
  expect(new Set(articles.map((a) => a.slug)).size).toBe(articles.length);
});

test("les articles de l'ancien site tiennent dans les longueurs, sans prendre une adresse déjà utilisée", () => {
  for (const a of anciens) {
    expect(a.titre.length, a.slug).toBeLessThanOrEqual(70);
    expect(a.chapo.length, a.slug).toBeLessThanOrEqual(220);
    expect(texteBrut(texteRiche(a.corps)).length, a.slug).toBeGreaterThan(1000);
  }
  const adresses = [...articles, ...anciens, ...reecrits].map((a) => a.slug);
  expect(new Set(adresses).size).toBe(adresses.length);
  for (const r of reecrits) expect(anciens.some((a) => a.slug === r.remplace), r.remplace).toBe(true);
});

test("un texte simple devient un texte riche, liens compris", () => {
  const riche = texteRiche([{ h2: "Titre" }, { p: "Voir [ma page](/sites-web) ici." }, { encadre: "À retenir" }]);
  expect(riche.children?.map((n) => n.type)).toEqual(["heading", "paragraph", "block"]);
  expect(riche.children?.[1]?.children?.[1]).toMatchObject({ type: "link", fields: { url: "/sites-web" } });
  expect(texteBrut(riche)).toBe("Titre\nVoir ma page ici.\nÀ retenir");
  expect(minutes(riche)).toBe(1);
});

test("la ponctuation française ne se retrouve jamais seule en début de ligne", () => {
  expect(typo("« Oui » : 1 200 € ?")).toBe("«\u00a0Oui\u00a0»\u00a0: 1\u202f200\u00a0€\u00a0?");
  expect(typo("le 28 janvier 2026")).toBe("le 28 janvier 2026");
});
