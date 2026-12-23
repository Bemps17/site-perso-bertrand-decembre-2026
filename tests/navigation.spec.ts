import { expect, test } from "@playwright/test";
import { contact, rappel } from "../src/content/contact";
import { navigation } from "../src/content/site";

test.beforeEach(({ page }) => {
  test.skip(page.viewportSize()!.width >= 768, "la barre d'onglets n'existe que sur téléphone");
});

test("la barre d'onglets mène partout et montre où l'on est", async ({ page }) => {
  await page.goto("/?niveau=fixe");
  const barre = page.getByRole("navigation", { name: navigation.nom });
  await expect(barre.getByRole("link", { name: "Accueil" })).toHaveAttribute("aria-current", "page");
  await barre.getByRole("link", { name: "Projets" }).click();
  await expect(page).toHaveURL(/\/realisations$/);
  await expect(barre.getByRole("link", { name: "Projets" })).toHaveAttribute("aria-current", "page");

  for (const { href, texte } of navigation.plus) {
    await barre.getByRole("button", { name: navigation.ouvrirPlus }).click();
    await page.getByRole("link", { name: texte, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${href}$`));
    await expect(page.locator("#plus")).toBeHidden();
  }
});

test("« Rappel » ouvre la fenêtre, depuis n'importe quelle page", async ({ page }) => {
  await page.goto("/devis");
  await page.getByRole("navigation", { name: navigation.nom }).getByRole("button", { name: contact.bouton }).click();
  await expect(page.getByRole("dialog", { name: rappel.titre })).toBeVisible();
  await expect(page.getByLabel(rappel.telephone)).toBeFocused();
});

test("la barre laisse la place au clavier pendant une saisie", async ({ page }) => {
  await page.goto("/devis");
  const barre = page.getByRole("navigation", { name: navigation.nom });
  await page.getByText("Un nouveau site").click();
  await expect(barre).toBeVisible();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.locator("textarea").focus();
  await expect(barre).toBeHidden();
});

test("les cinq onglets tiennent sur 320 px, même avec un grand texte", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 640 });
  await page.goto("/realisations");
  await page.addStyleTag({ content: "html { font-size: 135% }" });
  const debords = await page
    .locator(".onglet")
    .evaluateAll((onglets) => onglets.filter((o) => o.scrollWidth > o.clientWidth).map((o) => o.textContent));
  expect(debords).toEqual([]);
});
