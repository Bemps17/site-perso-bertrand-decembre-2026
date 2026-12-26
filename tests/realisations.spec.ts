import { expect, test } from "@playwright/test";
import { travaux } from "../src/content/accueil";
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
  for (const adresse of ["/?niveau=fixe", "/realisations", "/realisations/budget", "/a-propos", "/mentions-legales", "/confidentialite", "/sites-web", "/outils-sur-mesure", "/identite-visuelle", "/realisations/hangar-8"]) {
    await page.goto(adresse);
    await page.addStyleTag({ content: "html { font-size: 135% }" });
    const dehors = await page.evaluate(() =>
      [...document.querySelectorAll("h1, h2, h3, p, button, a")]
        .filter((e) => !e.closest(".orbite, .metiers, .overflow-x-auto") && e.getBoundingClientRect().right > innerWidth)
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

test("toucher l'image d'un projet ouvre sa fiche, puis l'agrandit", async ({ page }) => {
  const { nom, slug, captures, galerie } = realisations[0]!;
  for (const depart of ["/?niveau=fixe", "/realisations"]) {
    await page.goto(depart);
    await page.locator(`a.image-lien[href="/realisations/${slug}"]`).click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(nom);
  }
  await page.getByRole("button", { name: `${pageRealisations.agrandir} : ${captures[0].alt}` }).click();
  const fenetre = page.getByRole("dialog", { name: pageRealisations.visionneuse });
  const total = captures.length + galerie.length;
  await expect(fenetre.getByText(`1 / ${total}`)).toBeVisible();
  await fenetre.getByRole("button", { name: pageRealisations.prochaine }).click();
  await expect(fenetre.getByText(`2 / ${total}`)).toBeVisible();

  const image = fenetre.getByRole("button", { name: `${pageRealisations.grossir} : ${captures[1].alt}` });
  const avant = (await image.boundingBox())!.width;
  await image.click();
  await expect.poll(async () => (await image.boundingBox())!.width).toBeGreaterThan(avant * 1.5);
  await page.keyboard.press("Escape");
  await expect(fenetre).toBeHidden();
});

test("toucher la capture d'un site d'exemple ouvre la vraie page", async ({ page }) => {
  for (const { slug, lien, nom } of realisations.filter((r) => r.lien?.startsWith("/exemples/"))) {
    await page.goto("/realisations");
    const ouverture = page.waitForEvent("popup");
    await page.getByRole("link", { name: `${travaux.page} : ${nom}` }).click();
    const exemple = await ouverture;
    await expect(exemple).toHaveURL(lien!);
    await expect(exemple.getByText("Bertrand Fouquet").first(), slug).toBeAttached();
    expect(await exemple.evaluate(() => document.documentElement.scrollWidth - innerWidth), slug).toBeLessThanOrEqual(0);
    await exemple.close();
  }
});

test("le curseur avant-après suit la main et le clavier", async ({ page }) => {
  await page.goto("/exemples/paysagiste/index.html");
  const curseur = page.getByRole("slider", { name: "Comparer avant et après" });
  const coupe = () => page.locator(".avant-apres").evaluate((e) => Number(getComputedStyle(e).getPropertyValue("--x")));
  await curseur.scrollIntoViewIfNeeded();
  const { x, y, width, height } = (await curseur.boundingBox())!;
  await page.mouse.move(x + width / 2, y + height / 2);
  await page.mouse.down();
  await page.mouse.move(x + width * 0.8, y + height / 2);
  await page.mouse.up();
  await expect.poll(coupe).toBeGreaterThan(0.7);
  await curseur.press("Home");
  await expect.poll(coupe).toBe(0);
});
