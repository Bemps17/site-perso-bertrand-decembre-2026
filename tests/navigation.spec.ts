import { expect, test } from "@playwright/test";
import { contact, rappel } from "../src/content/contact";
import { navigation } from "../src/content/site";

test("le menu du haut se retire en descendant et revient en remontant", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const entete = page.getByRole("banner");
  await expect(entete).toBeInViewport();
  // Recommencé tant que la page n'est pas prête à suivre le défilement.
  await expect(async () => {
    await page.evaluate(() => scrollTo(0, 0));
    await page.evaluate(() => scrollTo(0, 900));
    await expect(entete).not.toBeInViewport({ timeout: 800 });
  }).toPass();
  await page.evaluate(() => scrollTo(0, 800));
  await expect(entete).toBeInViewport({ ratio: 1 });
});

test.describe("le menu en néons, sur téléphone", () => {
  test.beforeEach(({ page }) => {
    test.skip(page.viewportSize()!.width >= 1024, "sur ordinateur, les liens sont dans la barre");
  });

  test("le menu mène partout et montre où l'on est", async ({ page }) => {
    await page.goto("/?niveau=fixe");
    const menu = page.getByRole("dialog", { name: navigation.menu });
    for (const { href, texte } of navigation.liens) {
      await page.getByRole("button", { name: navigation.ouvrir }).click();
      await menu.getByRole("link", { name: texte }).click();
      await expect(menu).toBeHidden();
      await expect(page).toHaveURL(new RegExp(`${href}$`));
      // Une ancre fait descendre la page : le menu revient dès qu'on remonte.
      await expect(async () => {
        await page.evaluate(() => scrollBy(0, -100));
        await expect(page.getByRole("banner")).toBeInViewport({ timeout: 500 });
      }).toPass();
    }
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await expect(menu.getByRole("link", { name: "Demander un devis" })).toHaveAttribute("aria-current", "page");
    await page.keyboard.press("Escape");
    await expect(menu).toBeHidden();
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await menu.getByRole("button", { name: navigation.fermer }).click();
    await expect(menu).toBeHidden();
    await expect(page.getByRole("button", { name: navigation.ouvrir })).toBeFocused();
  });

  test("« Être rappelé » s'ouvre par-dessus le menu", async ({ page }) => {
    await page.goto("/devis");
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await page.getByRole("dialog", { name: navigation.menu }).getByRole("button", { name: contact.bouton }).click();
    await expect(page.getByRole("dialog", { name: rappel.titre })).toBeVisible();
    await expect(page.getByRole("dialog", { name: rappel.titre }).getByLabel(rappel.telephone)).toBeFocused();
  });

  test("l'en-tête et le menu tiennent sur 320 px, même avec un grand texte", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.goto("/realisations");
    await page.addStyleTag({ content: "html { font-size: 135% }" });
    await page.evaluate(() => scrollTo(0, 900));
    await page.evaluate(() => scrollTo(0, 800));
    await expect(page.getByRole("banner").getByRole("button", { name: contact.bouton })).toBeInViewport({ ratio: 1 });
    await expect(page.getByRole("button", { name: navigation.ouvrir })).toBeInViewport({ ratio: 1 });
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    const menu = page.getByRole("dialog", { name: navigation.menu });
    expect(await menu.evaluate((m) => m.scrollWidth - m.clientWidth)).toBe(0);
  });
});

test("le mode clair s'allume depuis le menu et se retient", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const fond = page.locator("html");
  await page.getByRole("button", { name: navigation.ouvrir }).click();
  await page.getByRole("button", { name: navigation.passerAuClair }).click();
  await expect(fond).toHaveCSS("background-color", "rgb(243, 247, 252)");
  await page.goto("/realisations");
  await expect(fond).toHaveAttribute("data-mode", "clair");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#dcebfa");
  await page.getByRole("button", { name: navigation.ouvrir }).click();
  await page.getByRole("button", { name: navigation.passerAuSombre }).click();
  await expect(fond).toHaveCSS("background-color", "rgb(7, 6, 13)");
});

test("le mode caméléon pose la peau sur l'arrivée, puis la retire", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  await page.goto("/realisations");
  const basculer = async () => {
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await page.getByRole("button", { name: navigation.modeCameleon }).click();
  };
  await basculer();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("[data-peau]")).toBeAttached();

  await page.goto("/?niveau=allege");
  await basculer();
  await expect(page.locator('[data-peau="posee"] canvas')).toBeVisible({ timeout: 25_000 });
  await basculer();
  await expect(page.locator("[data-peau]")).toHaveCount(0, { timeout: 25_000 });
  expect(erreurs).toEqual([]);
});

test("les effets allégés remplacent le décor animé et se retiennent", async ({ page }) => {
  await page.goto("/?niveau=allege");
  await page.getByRole("button", { name: navigation.ouvrir }).click();
  const bouton = page.getByRole("button", { name: navigation.effetsLegers });
  await bouton.click();
  await expect(bouton).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator('[data-scene="fixe"] canvas')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-scene="fixe"]')).toBeAttached();
});
