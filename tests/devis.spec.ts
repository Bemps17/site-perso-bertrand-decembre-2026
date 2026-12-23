import { randomInt } from "node:crypto";
import { Pool } from "pg";
import { expect, test, type Page } from "@playwright/test";
import { devis, echeances, erreursDevis, typesProjet } from "../src/content/devis";

const base = new Pool({ connectionString: process.env.DATABASE_URL });
test.afterAll(() => base.end());

/** Une adresse et un e-mail fictifs par test, pour ne pas partager la limite d'envoi. */
const visiteur = () => {
  const n = randomInt(1e9);
  return { email: `test${n}@example.com`, ip: `10.${(n >> 16) & 255}.${(n >> 8) & 255}.${n & 255}` };
};

async function jusquAuBesoin(page: Page, ip: string) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  await page.goto("/devis");
  await page.waitForLoadState("networkidle");
  await page.getByText(typesProjet.appli).click();
  await page.getByRole("button", { name: devis.suivant }).click();
  await expect(page.getByRole("heading", { name: devis.etapes[1] })).toBeFocused();
}

async function jusquAuNom(page: Page, ip: string) {
  await jusquAuBesoin(page, ip);
  await page.getByLabel(devis.besoin).fill("Suivre mes chantiers");
  await page.getByText(echeances.trimestre).click();
  await page.getByRole("button", { name: devis.suivant }).click();
  await expect(page.getByRole("heading", { name: devis.etapes[2] })).toBeFocused();
}

test("une demande complète arrive dans la base", async ({ page }) => {
  const { email, ip } = visiteur();
  await jusquAuNom(page, ip);
  await page.getByLabel(devis.nom).fill("Camille");
  await page.getByLabel(devis.email).fill(email);
  await page.waitForTimeout(1100);
  await page.getByRole("button", { name: devis.envoyer }).click();
  await expect(page.getByRole("heading", { name: devis.confirmation })).toBeFocused();
  const { rows } = await base.query("select type_projet, besoin, echeance, nom, telephone from devis where email = $1", [email]);
  expect(rows).toEqual([
    { type_projet: "appli", besoin: "Suivre mes chantiers", echeance: "trimestre", nom: "Camille", telephone: null },
  ]);
});

test("chaque oubli est expliqué et rien n'est perdu", async ({ page }) => {
  await page.goto("/devis");
  await page.waitForLoadState("networkidle");
  await page.getByRole("button", { name: devis.suivant }).click();
  await expect(page.getByText(erreursDevis.typeProjet)).toBeVisible();
  await expect(page.getByLabel(typesProjet.site)).toBeFocused();

  await jusquAuNom(page, visiteur().ip);
  await page.getByRole("button", { name: devis.envoyer }).click();
  await expect(page.getByLabel(devis.nom)).toBeFocused();
  await page.getByLabel(devis.nom).fill("Camille");
  await page.getByRole("button", { name: devis.envoyer }).click();
  await expect(page.getByText(erreursDevis.reponse)).toBeVisible();
  await page.getByRole("button", { name: devis.precedent }).click();
  await expect(page.getByLabel(devis.besoin)).toHaveValue("Suivre mes chantiers");
});

test("en cas de panne, les réponses restent", async ({ page }) => {
  const { email, ip } = visiteur();
  await jusquAuNom(page, ip);
  await page.getByLabel(devis.nom).fill("Camille");
  await page.getByLabel(devis.email).fill(email);
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: devis.envoyer }).click();
  await expect(page.getByText(erreursDevis.echec)).toBeVisible();
  await expect(page.getByLabel(devis.email)).toHaveValue(email);
});

test("rien ne déborde avec un grand texte sur un petit écran", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await page.addInitScript(() => addEventListener("DOMContentLoaded", () => (document.documentElement.style.fontSize = "135%")));
  await jusquAuNom(page, visiteur().ip);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("un envoi trop rapide pour un humain n'enregistre rien", async ({ page }) => {
  const { email, ip } = visiteur();
  await page.addInitScript(() => (performance.now = () => 0));
  await jusquAuNom(page, ip);
  await page.getByLabel(devis.nom).fill("Robot");
  await page.getByLabel(devis.email).fill(email);
  await page.getByRole("button", { name: devis.envoyer }).click();
  await expect(page.getByText(erreursDevis.echec)).toBeVisible();
  expect((await base.query("select 1 from devis where email = $1", [email])).rowCount).toBe(0);
});
