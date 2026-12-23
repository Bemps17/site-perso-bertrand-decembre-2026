import { expect, test } from "@playwright/test";
import { pageRealisations, realisations } from "../src/content/realisations";
import { navigation } from "../src/content/site";

test("les réalisations se parcourent de l'accueil à la dernière fiche", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  if (page.viewportSize()!.width < 768) await page.getByRole("button", { name: navigation.ouvrir }).click();
  await page.getByRole("link", { name: "Mes réalisations", exact: true }).first().click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(pageRealisations.titre);
  await expect(page.getByRole("link", { name: pageRealisations.detail })).toHaveCount(realisations.length);

  await page.getByRole("link", { name: `${pageRealisations.detail} : ${realisations[0]!.nom}` }).click();
  for (const { nom, reponse } of realisations) {
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(nom);
    await expect(page.getByText(reponse)).toBeVisible();
    await page.getByRole("link", { name: pageRealisations.suivante }).click();
  }
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(realisations[0]!.nom);
});

test("un projet inconnu mène à la page introuvable", async ({ page }) => {
  expect((await page.goto("/realisations/inconnu"))?.status()).toBe(404);
});

test("rien ne déborde avec un grand texte sur un petit téléphone", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  for (const adresse of ["/?niveau=fixe", "/realisations", "/realisations/budget", "/a-propos", "/mentions-legales", "/confidentialite", "/sites-web", "/outils-sur-mesure"]) {
    await page.goto(adresse);
    await page.addStyleTag({ content: "html { font-size: 135% }" });
    const dehors = await page.evaluate(() =>
      [...document.querySelectorAll("h1, h2, h3, p, button, a")]
        .filter((e) => !e.closest(".orbite") && e.getBoundingClientRect().right > innerWidth)
        .map((e) => e.textContent),
    );
    expect(dehors, adresse).toEqual([]);
  }
});

test("la vidéo d'une fiche s'arrête et repart à la demande", async ({ page }) => {
  await page.goto("/realisations/zenith");
  const pause = page.getByRole("button", { name: pageRealisations.pause });
  const lire = page.getByRole("button", { name: pageRealisations.lire });
  await lire.scrollIntoViewIfNeeded();
  await expect(pause).toBeVisible();
  await pause.click();
  await expect(lire).toBeVisible();
});
