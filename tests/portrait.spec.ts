import { expect, test } from "@playwright/test";
import { reveil } from "../src/content/a-propos/reveil";

for (const mouvement of ["no-preference", "reduce"] as const)
  test(`le portrait se change en vraie photo (mouvement : ${mouvement})`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: mouvement });
    await page.goto("/a-propos?niveau=fixe");
    const portrait = page.getByRole("button", { name: reveil.inviter });
    await portrait.focus();
    await page.keyboard.press("Enter");

    const fenetre = page.getByRole("dialog", { name: reveil.fenetre });
    await expect(fenetre.getByText(reveil.reve.titre)).toBeVisible();
    await expect(fenetre.getByText(reveil.reel.titre)).toBeVisible({ timeout: 15_000 });
    await fenetre.getByRole("button", { name: reveil.versReve }).click();
    await expect(fenetre.getByText(reveil.reve.titre)).toBeVisible();

    await page.keyboard.press("Escape");
    await expect(fenetre).toBeHidden({ timeout: 15_000 });
    await expect(portrait).toBeFocused();
  });

test("sans WebGL, une photo remplace l'autre", async ({ page }) => {
  await page.addInitScript(() => {
    HTMLCanvasElement.prototype.getContext = () => null;
  });
  await page.goto("/a-propos?niveau=fixe");
  await page.getByRole("button", { name: reveil.inviter }).click();
  await expect(page.locator(".reveil-reel")).toHaveCSS("opacity", "1", { timeout: 15_000 });
});

test("toucher la photo l'agrandit, sans la changer", async ({ page }) => {
  await page.goto("/a-propos?niveau=fixe");
  await page.getByRole("button", { name: reveil.agrandir }).click({ position: { x: 100, y: 120 } });
  const fenetre = page.locator(".reveil");
  await expect(fenetre).toHaveAttribute("data-rendu", /scene|images/, { timeout: 15_000 });
  await page.waitForTimeout(2500);
  await expect(fenetre).not.toHaveAttribute("data-reel");
  await expect(fenetre.getByText(reveil.reel.titre)).toHaveCount(0);
  // À l'instant où la fenêtre se ferme, le portrait de la page est déjà là : pas de trou d'une image.
  await page.evaluate(() => {
    const fermer = HTMLDialogElement.prototype.close;
    HTMLDialogElement.prototype.close = function () {
      fermer.call(this);
      this.dataset.portrait = getComputedStyle(document.querySelector("img[data-portrait]")!).opacity;
    };
  });
  await fenetre.getByRole("button", { name: reveil.fermer }).click();
  await expect(fenetre).toBeHidden({ timeout: 15_000 });
  await expect(fenetre).toHaveAttribute("data-portrait", "1");
});
