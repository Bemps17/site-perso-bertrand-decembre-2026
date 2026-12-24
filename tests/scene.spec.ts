import { expect, test, type Page } from "@playwright/test";
import { contact } from "../src/content/contact";

function relever(page: Page) {
  const erreurs: string[] = [];
  const scripts: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  page.on("pageerror", (e) => erreurs.push(e.message));
  page.on("request", (r) => r.resourceType() === "script" && scripts.push(r.url()));
  return { erreurs, scripts };
}

test("la scène s'affiche derrière la page, sans erreur", async ({ page }) => {
  const { erreurs } = relever(page);
  await page.goto("/?niveau=allege&arret");
  await expect(page.locator('[data-prete="true"] canvas')).toBeAttached({ timeout: 25_000 });
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  expect(erreurs).toEqual([]);
});

test("le mouvement réduit donne l'image fixe, sans télécharger la 3D", async ({ page }) => {
  const { erreurs, scripts } = relever(page);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.locator('[data-scene="fixe"] [data-image="sombre"] img').last()).toBeVisible();
  await page.waitForLoadState("networkidle");
  const contenus = await Promise.all(scripts.map(async (s) => (await page.request.get(s)).text()));
  expect(contenus.some((c) => c.includes("uSoleil"))).toBe(false);
  expect(erreurs).toEqual([]);
});

test("sans WebGL, l'image fixe prend le relais", async ({ page }) => {
  const { erreurs } = relever(page);
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/");
  await expect(page.locator('[data-scene="fixe"] [data-image="sombre"] img').last()).toBeVisible();
  expect(erreurs).toEqual([]);
});

test("sans carte graphique, rien ne s'anime : l'image fixe et un ciel immobile", async ({ page }) => {
  await page.addInitScript(() => {
    const lire = WebGL2RenderingContext.prototype.getParameter;
    WebGL2RenderingContext.prototype.getParameter = function (nom) {
      return nom === 0x9246 ? "ANGLE (Google, Vulkan (SwiftShader Device))" : lire.call(this, nom);
    };
  });
  await page.goto("/");
  await expect(page.locator('[data-scene="fixe"] [data-image="sombre"] img').last()).toBeVisible();
  await expect(page.locator(".fond canvas[data-peint]")).toBeAttached();
  await expect(page.locator("[data-scene] canvas")).toHaveCount(0);
});

test("si le contexte WebGL est perdu, l'image fixe prend le relais", async ({ page }) => {
  await page.goto("/?niveau=allege&arret");
  await expect(page.locator('[data-prete="true"] canvas')).toBeAttached({ timeout: 25_000 });
  await page.evaluate(() =>
    document.querySelector<HTMLCanvasElement>("[data-scene] canvas")!.getContext("webgl2")!.getExtension("WEBGL_lose_context")!.loseContext(),
  );
  await expect(page.locator('[data-scene="fixe"] [data-image="sombre"] img').last()).toBeVisible();
});

test("le compteur s'affiche en haut à droite, seulement sur demande", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await expect(page.locator('[data-scene="fixe"]')).toBeAttached();
  await expect(page.locator("[data-compteur]")).toHaveCount(0);

  await page.goto("/?niveau=fixe&mesures");
  await expect(page.locator("[data-compteur]")).toBeInViewport({ ratio: 1 });
});

test("la scène s'arrête derrière la fenêtre ouverte, puis repart", async ({ page }) => {
  await page.addInitScript(() => {
    const dessiner = WebGL2RenderingContext.prototype.drawArrays;
    const compte = Object.assign(window, { dessins: 0 });
    WebGL2RenderingContext.prototype.drawArrays = function (...a) {
      // Seulement la scène de l'accueil : le ciel du fond a sa propre toile.
      if ((this.canvas as HTMLCanvasElement).closest("[data-scene]")) compte.dessins++;
      return dessiner.apply(this, a);
    };
  });
  const dessins = async () => {
    const lire = () => page.evaluate(() => (window as unknown as { dessins: number }).dessins);
    const avant = await lire();
    await page.waitForTimeout(1500);
    return (await lire()) - avant;
  };
  await page.goto("/?niveau=allege");
  await expect(page.locator('[data-prete="true"] canvas')).toBeAttached({ timeout: 25_000 });
  expect(await dessins()).toBeGreaterThan(0);
  await page.getByRole("button", { name: contact.bouton }).first().click();
  await expect.poll(dessins).toBe(0);
  await page.keyboard.press("Escape");
  await expect.poll(dessins).toBeGreaterThan(0);

  // Elle s'arrête aussi quand elle est effacée derrière les textes, et revient en bas de page.
  await page.evaluate(() => scrollTo(0, innerHeight * 2));
  await expect.poll(dessins).toBe(0);
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect.poll(dessins).toBeGreaterThan(0);
});

test("le ciel du fond bouge, et s'immobilise avec les effets allégés", async ({ page }) => {
  const { erreurs } = relever(page);
  await page.addInitScript(() => {
    const dessiner = WebGL2RenderingContext.prototype.drawArrays;
    const compte = Object.assign(window, { ciel: 0 });
    WebGL2RenderingContext.prototype.drawArrays = function (...a) {
      if ((this.canvas as HTMLCanvasElement).closest(".fond")) compte.ciel++;
      return dessiner.apply(this, a);
    };
  });
  const dessins = async () => {
    const lire = () => page.evaluate(() => (window as unknown as { ciel: number }).ciel);
    const avant = await lire();
    await page.waitForTimeout(1200);
    return (await lire()) - avant;
  };
  await page.goto("/a-propos?niveau=allege");
  await expect(page.locator(".fond canvas[data-peint]")).toBeAttached();
  await expect.poll(dessins).toBeGreaterThan(0);
  await page.evaluate(() => localStorage.setItem("effets", "legers"));
  await page.reload();
  await expect(page.locator(".fond canvas[data-peint]")).toBeAttached();
  await expect.poll(dessins).toBe(0);
  expect(erreurs).toEqual([]);
});
