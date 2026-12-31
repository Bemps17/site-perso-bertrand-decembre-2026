import { expect, test } from "@playwright/test";
import { premierEcran } from "../src/content/accueil";
import { pageIntrouvable } from "../src/content/site";

test("l'accueil s'affiche sans erreur ni débordement", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));

  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(premierEcran.nom);
  await page.evaluate(() => document.fonts.ready);
  await expect(page.locator("html")).toHaveCSS("background-color", "rgb(7, 6, 13)");
  expect(await page.evaluate(() => [...document.fonts].some((f) => f.status === "loaded"))).toBe(true);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  expect(erreurs).toEqual([]);
});

test("les en-têtes protègent la page et la cachent des moteurs", async ({ request }) => {
  const enTetes = (await request.get("/")).headers();
  expect(enTetes["content-security-policy"]).toContain("frame-ancestors 'none'");
  expect(enTetes["content-security-policy"]).not.toContain("unsafe-eval");
  expect(enTetes["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(enTetes["permissions-policy"]).toContain("camera=()");
  expect(enTetes["x-content-type-options"]).toBe("nosniff");
  expect(enTetes["x-robots-tag"]).toContain("noindex");
  expect(enTetes["x-powered-by"]).toBeUndefined();
});

test("une adresse inconnue ramène à l'accueil au clavier", async ({ page }) => {
  const reponse = await page.goto("/nulle-part");
  expect(reponse?.status()).toBe(404);
  const lien = page.getByRole("link", { name: pageIntrouvable.lien });
  await lien.focus();
  await expect(lien).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { level: 1 })).toContainText(premierEcran.nom);
});

test.describe("sans JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("le contenu reste lisible", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByText(premierEcran.suite)).toBeVisible();
  });
});

test("le site s'installe comme une appli en plein écran", async ({ page, request }) => {
  await page.goto("/");
  const adresse = await page.locator('link[rel="manifest"]').getAttribute("href");
  const appli = await (await request.get(adresse!)).json();
  expect(appli).toMatchObject({ display: "fullscreen", start_url: "/", scope: "/" });
  for (const { src } of appli.icons) expect((await request.get(src)).headers()["content-type"]).toBe("image/png");
  // Aucune proposition d'installation ne s'affiche d'elle-même devant le visiteur.
  expect(await page.evaluate(() => dispatchEvent(new Event("beforeinstallprompt", { cancelable: true })))).toBe(false);
});
