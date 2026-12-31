import { expect, test } from "@playwright/test";

test("« Aller au contenu » est le premier arrêt et saute le menu", async ({ page }) => {
  await page.goto("/sites-web");
  await page.keyboard.press("Tab");
  const lien = page.getByRole("link", { name: "Aller au contenu" });
  await expect(lien).toBeFocused();
  await expect(lien).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("la visite des métiers s'arrête quand le clavier l'atteint", async ({ page }) => {
  await page.goto("/");
  const lien = page.locator(".metiers-note a");
  await lien.focus();
  const adresse = await lien.getAttribute("href");
  await page.waitForTimeout(3000);
  expect(await lien.getAttribute("href")).toBe(adresse);
});

test("dans la visionneuse, les flèches gardent la main", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/realisations/zenith");
  await page.locator("[data-vue]").first().click();
  const vue = page.locator(".visionneuse-piste li:not([inert]) button");
  await vue.focus();
  const premiere = await vue.getAttribute("aria-label");
  await page.keyboard.press("ArrowRight");
  await expect(vue).not.toHaveAttribute("aria-label", premiere!);
  await expect(vue).toBeFocused();
  // Grossie, la capture se parcourt : les flèches n'en changent plus.
  const deuxieme = await vue.getAttribute("aria-label");
  await page.keyboard.press("Enter");
  await page.keyboard.press("ArrowLeft");
  await page.waitForTimeout(300);
  await expect(vue).toHaveAttribute("aria-label", deuxieme!);
});

test("revenir modifier son essai de site rend la main au titre", async ({ page }) => {
  await page.goto("/essayer");
  await page.locator("#activite").fill("Boulangerie");
  await page.keyboard.press("Enter");
  await page.getByRole("button", { name: "Modifier" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
});

test("un texte agrandi au double ne perd aucun mot", async ({ page }) => {
  for (const adresse of ["/", "/a-propos", "/sites-web"]) {
    await page.goto(adresse);
    await page.addStyleTag({ content: "html { font-size: 200% !important }" });
    const coupes = await page.locator("main :is(h1, h2, h3, p)").evaluateAll((textes) =>
      textes
        .filter((t) => t.checkVisibility() && !t.closest("[aria-hidden=true], .sr-only, .overflow-x-auto"))
        .filter((t) => {
          const lignes = document.createRange();
          lignes.selectNodeContents(t);
          return lignes.getBoundingClientRect().right > innerWidth + 2;
        })
        .map((t) => t.textContent),
    );
    expect(coupes, adresse).toEqual([]);
  }
});
