import { expect, test, type Page } from "@playwright/test";
import { arrivee, premierEcran, travaux } from "../src/content/accueil";
import { metiers } from "../src/content/accueil/metiers";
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
  await expect(bouton).toBeVisible();
  await page.locator("#travaux").scrollIntoViewIfNeeded();
  await page.evaluate(() => scrollTo(0, innerHeight * 1.8));
  await expect(entete).toHaveAttribute("data-contact", "true");
  await page.evaluate(() => scrollBy(0, -60));
  await expect(bouton).toBeInViewport({ ratio: 1 });
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(entete).toHaveAttribute("data-contact", "false");
  await expect(page.locator('[data-porte="fin_page"]')).toBeInViewport();
});

test("on sait tout de suite chez qui l'on est", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  await expect(page.getByRole("heading", { level: 1 })).toHaveAccessibleName(
    `${premierEcran.nom} ${premierEcran.metier}`,
  );
  await expect(page.getByText(premierEcran.suite)).toBeInViewport({ ratio: 1 });
  await page.getByRole("link", { name: arrivee.descendre }).click();
  await expect(page.locator("#travaux")).toBeInViewport();
});

test("le site montré prend le métier choisi et y reste", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const vitrine = page.locator("[data-metier]");
  for (const { cle, nom } of metiers) {
    const bouton = page.getByRole("group", { name: arrivee.choisir }).getByRole("button", { name: nom });
    await bouton.click();
    await expect(bouton).toHaveAttribute("aria-pressed", "true");
    await expect(vitrine).toHaveAttribute("data-metier", cle);
  }
  await page.waitForTimeout(3000);
  await expect(vitrine).toHaveAttribute("data-metier", metiers.at(-1)!.cle);
});

test("toucher le site montré ouvre la vraie page du métier", async ({ page, context }) => {
  test.slow();
  await page.goto("/?niveau=fixe");
  const vitrine = page.locator("[data-metier]");
  for (const { cle, nom } of metiers) {
    await page.getByRole("group", { name: arrivee.choisir }).getByRole("button", { name: nom }).click();
    await expect(vitrine).toHaveAttribute("data-metier", cle);
    if (cle === "autre") continue;
    const ouverture = context.waitForEvent("page");
    await vitrine.click();
    const site = await ouverture;
    await expect(site).toHaveURL(new RegExp(`/exemples/${cle}/index.html$`));
    await expect(site.getByText("Site d’exemple :")).toBeVisible();
    await expect(site.locator("h1")).toBeVisible();
    expect(await site.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
    await site.close();
  }
  await vitrine.click();
  await expect(page).toHaveURL(/\/essayer$/);
});

test("glisser le site montré passe au métier voisin, sans l'ouvrir", async ({ page, context, isMobile }) => {
  await page.goto("/?niveau=fixe");
  const vitrine = page.locator("[data-metier]");
  await page.getByRole("group", { name: arrivee.choisir }).getByRole("button", { name: metiers[0].nom }).click();
  await vitrine.scrollIntoViewIfNeeded();
  await page.waitForTimeout(2000);
  const cadre = (await vitrine.boundingBox())!;
  const [x, y] = [cadre.x + cadre.width / 2, cadre.y + cadre.height / 2];
  const doigt = isMobile ? await context.newCDPSession(page) : undefined;
  const glisser = async (dx: number) => {
    if (!doigt) {
      await page.mouse.move(x, y);
      await page.mouse.down();
      await page.mouse.move(x + dx, y, { steps: 6 });
      return page.mouse.up();
    }
    await doigt.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x, y }] });
    for (let i = 1; i <= 6; i++) await doigt.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x: x + (dx * i) / 6, y }] });
    await doigt.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  };
  await glisser(-120);
  await expect(vitrine).toHaveAttribute("data-metier", metiers[1]!.cle);
  await glisser(120);
  await expect(vitrine).toHaveAttribute("data-metier", metiers[0].cle);
  // Avant le premier, le dernier.
  await glisser(120);
  await expect(vitrine).toHaveAttribute("data-metier", metiers.at(-1)!.cle);
  // Un petit glissement hésitant ne change rien et n'ouvre rien.
  await glisser(-20);
  await expect(vitrine).toHaveAttribute("data-metier", metiers.at(-1)!.cle);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  await expect(page).toHaveURL(/niveau=fixe/);
  expect(context.pages()).toHaveLength(1);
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
