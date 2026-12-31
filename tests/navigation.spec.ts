import { expect, test } from "@playwright/test";
import { contact, rappel } from "../src/content/contact";
import { pied, navigation } from "../src/content/site";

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

test.describe("le menu en plein écran, sur téléphone", () => {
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

  test("balayer sur le côté ferme le menu, sans ouvrir le lien sous le doigt", async ({ page }) => {
    await page.goto("/realisations");
    const menu = page.getByRole("dialog", { name: navigation.menu });
    const lien = menu.getByRole("link", { name: "Qui je suis" });
    const balayer = async (distance: number) => {
      const { x, y, height } = (await lien.boundingBox())!;
      await page.mouse.move(x + 30, y + height / 2);
      await page.mouse.down();
      // Lentement : c'est la distance qui compte ici, pas l'élan.
      for (let i = 1; i <= 8; i++) {
        await page.mouse.move(x + 30 + (distance * i) / 8, y + height / 2);
        await page.waitForTimeout(40);
      }
      await page.waitForTimeout(200);
      await page.mouse.move(x + 31 + distance, y + height / 2);
      await page.mouse.up();
    };
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await page.waitForTimeout(700);
    await balayer(40);
    await page.waitForTimeout(500);
    await expect(menu).toBeVisible();
    await balayer(220);
    await expect(menu).toBeHidden();
    await expect(page).toHaveURL(/realisations$/);
  });

  test("« Être rappelé » s'ouvre par-dessus le menu", async ({ page }) => {
    await page.goto("/devis");
    await page.getByRole("button", { name: navigation.ouvrir }).click();
    await page.getByRole("dialog", { name: navigation.menu }).getByRole("button", { name: contact.bouton }).click();
    await expect(page.getByRole("dialog", { name: rappel.titre })).toBeVisible();
    await expect(page.getByRole("dialog", { name: rappel.titre }).getByLabel(rappel.telephone)).toBeFocused();
  });

  for (const [largeur, texte] of [[390, 100], [300, 100], [300, 130], [390, 200]] as const) {
    test(`« Être rappelé », ouvert depuis le menu, tient sur ${largeur} px avec un texte à ${texte} %`, async ({ page }) => {
      await page.setViewportSize({ width: largeur, height: 780 });
      await page.goto("/devis");
      await page.addStyleTag({ content: `html { font-size: ${texte}% }` });
      await page.getByRole("button", { name: navigation.ouvrir }).click();
      await page.getByRole("dialog", { name: navigation.menu }).getByRole("button", { name: contact.bouton }).click();
      const fenetre = page.getByRole("dialog", { name: rappel.titre });
      await expect(fenetre).toBeVisible();
      expect(await fenetre.evaluate((f) => f.scrollWidth - f.clientWidth)).toBe(0);
    });
  }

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

test("l'interrupteur du mode clair est dans la barre sur ordinateur, dans les réglages sur téléphone, et se retient", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const fond = page.locator("html");
  const interrupteur = page.getByRole("switch", { name: navigation.modeClair });
  const montrer = async () => {
    if (page.viewportSize()!.width < 1024) await page.getByRole("button", { name: navigation.ouvrir }).click();
  };
  await montrer();
  await interrupteur.click();
  await expect(interrupteur).toBeChecked();
  await expect(fond).toHaveCSS("background-color", "rgb(243, 247, 252)");
  await page.goto("/realisations");
  await expect(fond).toHaveAttribute("data-mode", "clair");
  await expect(page.locator('meta[name="theme-color"]')).toHaveAttribute("content", "#dcebfa");
  await montrer();
  await interrupteur.click();
  await expect(fond).toHaveCSS("background-color", "rgb(7, 6, 13)");
});

test("le logo BF ramène à l'accueil", async ({ page }) => {
  await page.goto("/realisations");
  await page.getByRole("banner").getByRole("link", { name: navigation.accueil }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("en bas de page, la flèche remonte et le cadenas mène à l'administration", async ({ page }) => {
  await page.goto("/a-propos");
  const bas = page.getByRole("contentinfo");
  await bas.getByRole("link", { name: pied.remonter }).click();
  await expect.poll(() => page.evaluate(() => scrollY)).toBe(0);
  await expect(page.getByRole("banner").getByRole("link", { name: navigation.accueil })).toBeFocused();
  // Elle s'ouvre à côté : le site reste où il était.
  const [admin] = await Promise.all([page.waitForEvent("popup"), bas.getByRole("link", { name: pied.administration.texte }).click()]);
  await expect(page).toHaveURL(/\/a-propos/);
  // Sans connexion, elle demande de s'identifier.
  await expect(admin).toHaveURL(/\/admin\/(login|create-first-user)/, { timeout: 25_000 });
});

test("le mode caméléon change tout le site, d'une page à l'autre, puis se retire", async ({ page }) => {
  const erreurs: string[] = [];
  page.on("console", (m) => m.type() === "error" && erreurs.push(m.text()));
  const fond = page.locator("html");
  const basculer = () => page.getByRole("button", { name: navigation.modeCameleon }).click();
  await page.goto("/realisations");
  await basculer();
  await expect(page).toHaveURL(/\/realisations$/);
  await expect(fond).toHaveCSS("background-color", "rgb(4, 20, 12)");
  await expect(page.getByRole("heading", { level: 1 })).toHaveCSS("font-family", /aventure/i);
  await expect(page.locator(".fond canvas[data-peint]")).toBeAttached({ timeout: 25_000 });

  await page.goto("/?niveau=allege");
  await expect(fond).toHaveCSS("background-color", "rgb(4, 20, 12)");
  await expect(page.locator('[data-peau="posee"] canvas')).toBeVisible({ timeout: 25_000 });
  // En bas de page, la forêt continue : le soleil ne revient pas.
  await page.evaluate(() => scrollTo(0, document.documentElement.scrollHeight));
  await expect(page.locator("[data-scene]")).toHaveCSS("opacity", "0");
  await page.evaluate(() => scrollTo(0, 0));
  await basculer();
  await expect(page.locator("[data-peau]")).toHaveCount(0, { timeout: 25_000 });
  await expect(fond).toHaveCSS("background-color", "rgb(7, 6, 13)");
  expect(erreurs).toEqual([]);
});

test("les effets allégés remplacent le décor animé et se retiennent", async ({ page }) => {
  await page.goto("/?niveau=allege");
  await page.getByRole("button", { name: navigation.ouvrir }).click();
  const bouton = page.getByRole("switch", { name: navigation.effetsLegers });
  await bouton.click();
  await expect(bouton).toBeChecked();
  await expect(page.locator('[data-scene="fixe"] canvas')).toHaveCount(0);
  await page.reload();
  await expect(page.locator('[data-scene="fixe"]')).toBeAttached();
});

test("au toucher, le caméléon du pied de page mange le logo, puis le rend", async ({ page }) => {
  await page.goto("/mentions-legales");
  const repas = page.getByRole("button", { name: pied.nourrir });
  const lettres = repas.locator(".repas-logo");
  await expect(lettres).toBeVisible();
  await repas.click();
  await expect(lettres).toBeHidden({ timeout: 10_000 });
  await expect(repas).not.toHaveAttribute("data-mange", { timeout: 20_000 });
  await expect(lettres).toBeVisible();
});

test("le caméléon caché apparaît quand on le touche, sans se mettre devant un lien", async ({ page }) => {
  for (const adresse of ["/?niveau=fixe", "/a-propos", "/realisations"]) {
    await page.goto(adresse);
    const cache = page.locator(".cachette");
    await expect(cache.locator(".cam-trait")).toHaveCSS("opacity", "0");
    await cache.click();
    await expect(cache.locator(".cam-trait")).toHaveCSS("opacity", "1");
    const devant = await cache.evaluate((c) => {
      const a = c.getBoundingClientRect();
      return [...document.querySelectorAll("main :is(a, button, summary, h1, h2, h3, p)")].filter((e) => {
        const b = e.getBoundingClientRect();
        return b.width && a.left < b.right && b.left < a.right && a.top < b.bottom && b.top < a.bottom;
      }).map((e) => `${e.tagName} ${e.textContent}`);
    });
    expect(devant).toEqual([]);
  }
});
