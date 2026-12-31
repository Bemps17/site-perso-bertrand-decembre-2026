import { expect, test } from "@playwright/test";
import { pied } from "../src/content/site";
import { DESCRIPTION_MAX, TITRE_MAX } from "../src/lib/seo";

test("chaque page du plan a un titre unique et court, un seul h1, une adresse de référence et une image de partage", async ({ page, request }, { project }) => {
  test.skip(project.name === "mobile", "le HTML est le même partout");
  const plan = await (await request.get("/sitemap.xml")).text();
  const chemins = [...plan.matchAll(/<loc>([^<]+)<\/loc>/g)].map(([, adresse]) => new URL(adresse!).pathname);
  expect(chemins).toContain("/a-propos");
  const titres = new Set<string>();
  for (const chemin of chemins) {
    await page.goto(chemin, { waitUntil: "domcontentloaded" });
    const titre = await page.title();
    titres.add(titre);
    // Un article ou une fiche garde le titre choisi dans l'administration, même long.
    if (!/^\/(blog|realisations)\//.test(chemin)) expect(titre.length, titre).toBeLessThanOrEqual(TITRE_MAX);
    expect((await page.locator('meta[name="description"]').getAttribute("content"))!.length, chemin).toBeLessThanOrEqual(DESCRIPTION_MAX);
    await expect(page.locator("h1")).toHaveCount(1);
    expect(new URL((await page.locator('link[rel="canonical"]').getAttribute("href"))!).pathname).toBe(chemin);
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", chemin.startsWith("/blog/") ? /\.jpe?g$/ : /partage\.jpg$/);
    for (const json of await page.locator('script[type="application/ld+json"]').allTextContents()) JSON.parse(json);
  }
  expect(titres.size).toBe(chemins.length);
  expect((await request.get("/partage.jpg")).status()).toBe(200);
});

test("le pied de page mène à des pages qui existent", async ({ request }) => {
  for (const { href } of pied.liens) expect((await request.get(href)).status(), href).toBe(200);
});
