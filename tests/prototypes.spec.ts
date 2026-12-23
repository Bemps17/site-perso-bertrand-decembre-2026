import { expect, test, type Page } from "@playwright/test";
import { prototypes } from "../src/content/prototypes";

function relever(page: Page) {
  const erreurs: string[] = [];
  const scripts: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  return { erreurs, scripts };
}

for (const { slug } of prototypes.liste) {
  const adresse = `/prototypes/${slug}`;

  test(`${slug} : la scène s'affiche sans erreur ni débordement`, async ({ page }) => {
    const { erreurs } = relever(page);
    await page.goto(`${adresse}?niveau=allege&arret`);
    await expect(page.locator('[data-prete="true"] canvas')).toBeAttached({ timeout: 25_000 });
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
    expect(erreurs).toEqual([]);
  });

  test(`${slug} : le mouvement réduit donne l'image fixe, sans charger la 3D`, async ({ page }) => {
    const { erreurs, scripts } = relever(page);
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(adresse);
    await expect(page.locator('[data-scene="fixe"] img').last()).toBeVisible();
    await page.waitForLoadState("networkidle");
    const contenus = await Promise.all(scripts.map(async (s) => (await page.request.get(s)).text()));
    expect(contenus.some((c) => c.includes("WebGLRenderer"))).toBe(false);
    expect(erreurs).toEqual([]);
  });

  test(`${slug} : sans WebGL, l'image fixe prend le relais`, async ({ page }) => {
    const { erreurs } = relever(page);
    await page.addInitScript(() => {
      HTMLCanvasElement.prototype.getContext = () => null;
    });
    await page.goto(adresse);
    await expect(page.locator('[data-scene="fixe"] img').last()).toBeVisible();
    expect(erreurs).toEqual([]);
  });
}
