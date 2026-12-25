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
