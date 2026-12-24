import { expect, test } from "@playwright/test";
import { offres } from "../src/content/accueil";
import { contact } from "../src/content/contact";
import { identite, outils, sitesWeb } from "../src/content/offres";
import { tarifs } from "../src/content/tarifs";

for (const [i, offre] of [sitesWeb, outils].entries())
  test(`l'offre « ${offre.pour} » mène de l'accueil au contact et ne montre que ses prix`, async ({ page }) => {
    await page.goto("/?niveau=fixe");
    await page.getByRole("link", { name: offres.liste[i]!.page.texte }).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(offre.titre);
    await expect(page.locator('main [data-porte="offre"]').getByRole("button", { name: contact.bouton })).toBeVisible();

    await page.getByRole("button", { name: tarifs.bouton }).click();
    for (const { nom, pour } of tarifs.liste)
      await expect(page.getByText(nom, { exact: true })).toBeVisible({ visible: pour === offre.pour });
    await page.locator("main").getByRole("link", { name: tarifs.devis }).click();
    await expect(page).toHaveURL(/\/devis$/);
  });

test("l'offre d'identité visuelle montre Hangar 8 et n'annonce aucun prix", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await page.getByRole("link", { name: offres.liste[2].page.texte }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(identite.titre);
  await expect(page.getByRole("button", { name: tarifs.bouton })).toHaveCount(0);
  await expect(page.locator("main").getByText("€")).toHaveCount(0);
  await page.locator('main figure a[href="/realisations/hangar-8"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hangar 8");
});
