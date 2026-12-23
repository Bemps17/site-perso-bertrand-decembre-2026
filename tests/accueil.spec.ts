import { expect, test, type Page } from "@playwright/test";
import { premierEcran, travaux } from "../src/content/accueil";
import { contact } from "../src/content/contact";
import { realisations } from "../src/content/realisations";
import { tarifs } from "../src/content/tarifs";

/** Garde les événements de mesure envoyés par la page. */
async function ecouter(page: Page) {
  await page.addInitScript(() => {
    const recus = Object.assign(window, { recus: [] as unknown[] }).recus;
    addEventListener("mesure", (e) => recus.push((e as CustomEvent).detail));
  });
  return () => page.evaluate(() => (window as unknown as { recus: unknown[] }).recus);
}

test("les tarifs sont cachés, puis révélés et comptés une fois", async ({ page }) => {
  const recus = await ecouter(page);
  await page.goto("/?niveau=fixe");
  await expect.poll(recus).toEqual([{ nom: "scene_niveau", proprietes: { niveau: "fixe", raison: "impose" } }]);
  const prix = page.getByText(tarifs.liste[0]!.prix, { exact: true });
  await expect(prix).toBeHidden();
  await page.getByRole("button", { name: tarifs.bouton }).click();
  await expect(prix).toBeVisible();
  await page.getByRole("button", { name: tarifs.fermer }).click();
  await expect(prix).toBeHidden();
  expect((await recus()).slice(1)).toEqual([{ nom: "tarifs_ouverts", proprietes: { emplacement: "faq" } }]);
});

test("jamais deux boutons pleins à l'écran en même temps", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const entete = page.getByRole("banner");
  const bouton = entete.getByRole("button", { name: contact.bouton });
  await expect(entete).toHaveAttribute("data-contact", "false");
  await expect(bouton).toBeHidden();
  await page.locator("#travaux").scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo(0, innerHeight * 1.8));
  await expect(entete).toHaveAttribute("data-contact", "true");
  await page.evaluate(() => scrollBy(0, -60));
  await expect(bouton).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(bouton).toBeHidden();
  await expect(page.locator('[data-porte="fin_page"]')).toBeInViewport();
});

test("on sait tout de suite chez qui l'on est", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    `${premierEcran.accueil} ${premierEcran.nom} ${premierEcran.metier.replace("\u00a0", " ")}`,
  );
  await expect(page.getByText(premierEcran.accroche)).toBeInViewport({ ratio: 1 });
  await expect(page.locator('[data-porte="hero"]').getByRole("button")).toBeInViewport({ ratio: 1 });
});

test("les réalisations défilent avec les boutons, sans élargir la page", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const [premiere, deuxieme] = [realisations[0]!, realisations[1]!];
  const fiche = (nom: string) => page.getByRole("heading", { level: 3, name: nom, exact: true });
  await fiche(premiere.nom).scrollIntoViewIfNeeded();
  await expect(fiche(premiere.nom)).toBeInViewport({ ratio: 1 });
  // Sans remonter la page vers le bouton, pour garder les fiches à l'écran.
  await page.getByRole("button", { name: travaux.suivant }).evaluate((b: HTMLButtonElement) => b.click());
  await expect(fiche(deuxieme.nom)).toBeInViewport({ ratio: 1 });
  await expect(fiche(premiere.nom)).not.toBeInViewport({ ratio: 1 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
