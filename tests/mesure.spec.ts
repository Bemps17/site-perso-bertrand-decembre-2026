import { gunzipSync } from "node:zlib";
import { expect, test, type Page } from "@playwright/test";
import { contact, rappel } from "../src/content/contact";
import { tarifs } from "../src/content/tarifs";

type Evenement = { event: string; properties: Record<string, unknown> };

/** Récupère ce qui partirait vers PostHog. Rien ne quitte la machine de test. */
async function intercepter(page: Page) {
  const recus: Evenement[] = [];
  const brut: string[] = [];
  const ailleurs: string[] = [];
  page.on("request", (r) => {
    if (r.url().startsWith("http") && !r.url().startsWith("http://localhost")) ailleurs.push(r.url());
  });
  await page.route("**/ingest/**", async (route) => {
    const corps = route.request().postDataBuffer();
    if (corps) {
      const texte = (corps[0] === 0x1f ? gunzipSync(corps) : corps).toString("utf8");
      brut.push(texte);
      const lu = JSON.parse(texte) as Evenement | Evenement[] | { batch: Evenement[] };
      recus.push(...(Array.isArray(lu) ? lu : "batch" in lu ? lu.batch : [lu]));
    }
    await route.fulfill({ json: { status: 1 } });
  });
  // PostHog ignore les robots : la page de test se présente comme un vrai navigateur.
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "webdriver", { get: () => false });
    Object.defineProperty(navigator, "userAgentData", { get: () => undefined });
    const ua = "Mozilla/5.0 (Linux; Android 10; K) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Mobile Safari/537.36";
    Object.defineProperty(navigator, "userAgent", { get: () => ua });
  });
  return { recus, brut, ailleurs, noms: () => recus.map((e) => e.event) };
}

test("les clics utiles sont comptés une fois, sans cookie ni donnée personnelle", async ({ page, context }) => {
  const { recus, brut, ailleurs, noms } = await intercepter(page);
  await page.goto("/?niveau=fixe&utm_source=carte&tel=0600000000");

  await page.locator('[data-porte="hero"]').getByRole("button", { name: contact.bouton }).click();
  await page.locator("dialog[open]").getByLabel(rappel.telephone).fill("06 00 00 00 00");
  await page.keyboard.press("Escape");
  await page.getByRole("button", { name: tarifs.bouton }).click();

  for (const nom of ["$pageview", "scene_niveau", "contact_ouvert", "rappel_commence", "tarifs_ouverts"]) {
    await expect.poll(noms, { message: nom, timeout: 15_000 }).toContain(nom);
    expect(noms().filter((n) => n === nom), nom).toHaveLength(1);
  }
  const ouverture = recus.find((e) => e.event === "contact_ouvert");
  expect(ouverture?.properties).toMatchObject({ porte: "rappel", emplacement: "hero", site: "decembre-2026" });

  expect(/06 ?00 ?00 ?00 ?00/.test(brut.join()), "un numéro est parti").toBe(false);
  expect(ailleurs).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => Object.keys(localStorage).length + Object.keys(sessionStorage).length)).toBe(0);
});

test("la page marche quand la mesure est bloquée", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("pageerror", (e) => erreurs.push(e.message));
  await page.route("**/ingest/**", (route) => route.abort());
  await page.goto("/?niveau=fixe");
  await page.locator('[data-porte="hero"]').getByRole("button", { name: contact.bouton }).click();
  await expect(page.locator("dialog[open]")).toBeVisible();
  await page.waitForTimeout(4000);
  expect(erreurs).toEqual([]);
});
