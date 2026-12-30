import { expect, test } from "@playwright/test";
import { besoins, generateur as t, styles } from "../src/content/generateur";
import { devis } from "../src/content/devis";

test("une activité donne un site qui marche, puis une demande de devis déjà remplie", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  // Sur un aperçu protégé, le cadre isolé n'a pas le cookie d'accès : ses propres demandes de photos échouent.
  await page.route("**/exemples/**/*.webp", (r) => (r.request().frame() === page.mainFrame() ? r.continue() : r.abort()));
  await page.goto("/essayer");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: t.fabriquer }).click();
  await expect(page.getByLabel(t.activite)).toBeFocused();

  await page.getByLabel(t.activite).fill("Kinésithérapeute");
  await expect(page.getByLabel(besoins["rendez-vous"].nom)).toBeChecked();
  await page.getByLabel(t.ville).fill("Le Mans");
  await page.getByRole("button", { name: t.fabriquer }).click();
  await expect(page.getByRole("heading", { name: t.resultat })).toBeFocused();

  const site = page.frameLocator(`iframe[title="${t.apercu}"]`);
  await expect(site.getByText("Kinésithérapeute au Mans")).toBeVisible();
  await expect.poll(() => site.locator("img").first().evaluate((i: HTMLImageElement) => i.naturalWidth)).toBeGreaterThan(0);
  await site.getByRole("banner").getByRole("link", { name: "Prendre rendez-vous" }).last().click();
  await site.getByRole("button", { name: "10 h 30" }).click();
  await site.getByRole("button", { name: /^Réserver .* à 10 h 30/ }).click();
  await expect(site.getByRole("status")).toContainText("rien n’est envoyé");

  await page.getByText(styles.nuit, { exact: true }).click();
  await expect(site.locator("html")).toHaveClass("nuit");
  await page.getByLabel(t.services).fill("Rééducation du genou");
  await expect(site.getByRole("heading", { name: "Rééducation du genou" })).toBeVisible();

  await page.getByRole("button", { name: t.agrandir }).click();
  await expect(page.getByRole("dialog", { name: t.apercu })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: t.apercu })).toBeHidden();
  expect(erreurs).toEqual([]);

  await page.getByRole("link", { name: t.vouloir }).click();
  await expect(page.getByRole("heading", { name: devis.etapes.precisions })).toBeVisible();
  await page.getByRole("button", { name: devis.suivant }).click();
  await expect(page.getByLabel(devis.besoin)).toHaveValue(/Kinésithérapeute, Le Mans[\s\S]*Rééducation du genou/);
});
