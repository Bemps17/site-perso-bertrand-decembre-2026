import { expect, test } from "@playwright/test";
import { offres } from "../src/content/accueil";
import { contact } from "../src/content/contact";
import { deplacement, laRochelle } from "../src/content/la-rochelle";
import { aide, identite, outils, sitesWeb } from "../src/content/offres";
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

test("l'offre d'identité visuelle montre Hangar 8, puis ses prix après un clic", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await page.getByRole("link", { name: offres.liste[2].page.texte }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(identite.titre);
  await expect(page.getByText("Logo et charte graphique", { exact: true })).toBeHidden();
  await page.getByRole("button", { name: tarifs.bouton }).click();
  for (const { nom, pour } of tarifs.liste) await expect(page.getByText(nom, { exact: true })).toBeVisible({ visible: pour === "identite" });
  await expect(page.getByText(tarifs.aPartIdentite)).toBeVisible();
  await expect(page.getByText("nom de domaine")).toHaveCount(0);
  await page.locator('main figure a[href="/realisations/hangar-8"]').click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hangar 8");
});

test("l'accueil mène à la page de La Rochelle, qui montre un projet du coin et reste hors du menu", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await page.locator("main").getByRole("link", { name: deplacement.lien }).click();
  await expect(page).toHaveURL(new RegExp(`${laRochelle.chemin}$`));
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(laRochelle.titre);
  await expect(page.locator(`header a[href="${laRochelle.chemin}"]`)).toHaveCount(0);
  await expect(page.locator(`main figure a[href="/realisations/${laRochelle.preuve.slug}"]`)).toBeVisible();
});

test("le coup de main mène de l'accueil au contact, sans prix tant qu'il n'y en a pas", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await page.locator("main").getByRole("link", { name: offres.suite.page.texte }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(aide.titre);
  await expect(page.locator('main [data-porte="offre"]').getByRole("button", { name: contact.bouton })).toBeVisible();
  await expect(page.getByRole("button", { name: tarifs.bouton })).toHaveCount(tarifs.liste.some((t) => t.pour === aide.pour) ? 1 : 0);
  await expect(page.getByText("nom de domaine")).toHaveCount(0);
  await page.locator("main").getByRole("link", { name: tarifs.devis }).click();
  await expect(page).toHaveURL(/\/devis$/);
});
