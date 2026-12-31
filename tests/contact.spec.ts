import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";
import { contact, creneaux, erreursRappel, rappel } from "../src/content/contact";

test.skip(!process.env.DATABASE_URL, "DATABASE_URL absente : base de test nécessaire");

const base = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, allowExitOnIdle: true });

/** Numéro fictif et adresse fictive, propres à chaque essai. */
function visiteur() {
  const chiffres = String(Math.floor(Math.random() * 1e8)).padStart(8, "0");
  return { saisie: `06${chiffres}`, telephone: `+336${chiffres}`, ip: `2001:db8:${chiffres.slice(0, 4)}:${chiffres.slice(4)}::1` };
}

/** La porte de l'en-tête : l'accueil en compte plusieurs. */
const porte = (page: Page) => page.getByRole("banner").getByRole("button", { name: contact.bouton });
const numero = (page: Page) => page.locator("dialog[open]").getByLabel(rappel.telephone);

async function ouvrir(page: Page, ip: string) {
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  await page.goto("/?niveau=fixe");
  await porte(page).click();
  await expect(numero(page)).toBeFocused();
}

test("être rappelé, entièrement au clavier", async ({ page }) => {
  const { saisie, telephone, ip } = visiteur();
  await page.setExtraHTTPHeaders({ "x-forwarded-for": ip });
  await page.goto("/?niveau=fixe");
  const bouton = porte(page);
  // « Aller au contenu », le logo, qui ramène à l'accueil, puis le contact.
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await page.keyboard.press("Tab");
  await expect(bouton).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(numero(page)).toBeFocused();
  await page.keyboard.type(saisie, { delay: 120 });
  await page.keyboard.press("Tab");
  await page.keyboard.press("Space");
  await expect(page.getByRole("button", { name: creneaux.matin })).toHaveAttribute("aria-pressed", "true");
  await numero(page).focus();
  await page.keyboard.press("Enter");
  await expect(page.getByRole("heading", { name: rappel.confirmation })).toBeFocused();
  await expect(page.getByRole("dialog")).toContainText(saisie);

  const { rows } = await base.query("select creneau, emplacement, courriel, empreinte from rappels where telephone = $1", [telephone]);
  // Sans clé Resend, l'e-mail échoue ici : la demande est gardée quand même.
  expect(rows).toEqual([{ creneau: "matin", emplacement: "entete", courriel: "echec", empreinte: expect.not.stringContaining(ip) }]);

  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(bouton).toBeFocused();
});

test("la confidentialité s'ouvre à côté, sans perdre la saisie", async ({ page, context }) => {
  const { saisie, ip } = visiteur();
  await ouvrir(page, ip);
  await numero(page).fill(saisie);
  const onglet = context.waitForEvent("page");
  await page.locator("dialog[open]").getByRole("link", { name: contact.confidentialite }).click();
  await expect(await onglet).toHaveURL(/\/confidentialite$/);
  await expect(numero(page)).toHaveValue(saisie);
});

test("un numéro incomplet est expliqué, puis corrigé", async ({ page }) => {
  await ouvrir(page, visiteur().ip);
  await numero(page).fill("06 12");
  await page.getByRole("button", { name: rappel.envoyer }).click();
  await expect(page.getByRole("alert").filter({ hasText: erreursRappel.saisie })).toBeVisible();
  await expect(numero(page)).toBeFocused();
  await numero(page).fill("06 12 3");
  await expect(page.getByText(erreursRappel.saisie)).toHaveCount(0);
});

test("en cas de panne, le numéro reste et WhatsApp est proposé", async ({ page }) => {
  const { saisie, ip } = visiteur();
  await ouvrir(page, ip);
  await numero(page).fill(saisie);
  await page.route("**/*", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await page.getByRole("button", { name: rappel.envoyer }).click();
  await expect(page.getByText(erreursRappel.echec)).toBeVisible();
  await expect(numero(page)).toHaveValue(saisie);
  await expect(page.getByRole("link", { name: erreursRappel.secours })).toHaveAttribute("href", /^https:\/\/wa\.me\/\d+\?text=/);
});

test("un robot qui remplit le champ piège n'enregistre rien", async ({ page }) => {
  const { saisie, telephone, ip } = visiteur();
  await ouvrir(page, ip);
  await numero(page).fill(saisie);
  await page.locator("dialog[open] input[name=suite]").evaluate((champ: HTMLInputElement) => (champ.value = "robot"));
  await page.waitForTimeout(1100);
  await page.getByRole("button", { name: rappel.envoyer }).click();
  await expect(page.getByText(erreursRappel.echec)).toBeVisible();
  expect((await base.query("select 1 from rappels where telephone = $1", [telephone])).rowCount).toBe(0);
});

test("la sixième demande de l'heure est refusée", async ({ page }) => {
  const { saisie, telephone, ip } = visiteur();
  await ouvrir(page, ip);
  await page.waitForTimeout(1100);
  for (let i = 0; i < 6; i++) {
    if (i > 0) await porte(page).click();
    if (i > 0) await page.waitForTimeout(1100);
    await numero(page).fill(saisie);
    await page.getByRole("button", { name: rappel.envoyer }).click();
    if (i === 5) break;
    await expect(page.getByRole("heading", { name: rappel.confirmation })).toBeVisible();
    await page.getByRole("button", { name: rappel.fermer }).click();
  }
  await expect(page.getByText(erreursRappel.limite)).toBeVisible();
  expect((await base.query("select 1 from rappels where telephone = $1", [telephone])).rowCount).toBe(5);
});
