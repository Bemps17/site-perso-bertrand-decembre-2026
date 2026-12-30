// Fabrique l'image fixe à partir de la scène elle-même.
// Lancer d'abord `pnpm build && pnpm start -p 3300`, puis : node scripts/image-fixe.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const dossier = "public/media/aube";
const formats = [
  // L'astre se place à une hauteur connue, celle que suppose `[data-image]` dans globals.css.
  { suffixe: "portrait", width: 480, height: 1040, echelle: 2, place: "[data-textes] { position: fixed; bottom: 709px } .vitrine-bloc { position: absolute; top: 468px; margin: 0 }" },
  { suffixe: "paysage", width: 2400, height: 1200, echelle: 1, place: "[data-textes] { position: fixed; right: 1523px; bottom: 438px } .vitrine-bloc { position: fixed; left: 1400px }" },
];
const navigateur = await chromium.launch({
  executablePath: process.env.PW_CHROMIUM || undefined,
  args: ["--enable-unsafe-swiftshader"],
});
mkdirSync(dossier, { recursive: true });

async function enWebp(page, png, largeur, qualite) {
  const url = await page.evaluate(
    async ([donnees, l, q]) => {
      const image = await createImageBitmap(await (await fetch(`data:image/png;base64,${donnees}`)).blob());
      const toile = new OffscreenCanvas(l, Math.round((image.height * l) / image.width));
      toile.getContext("2d").drawImage(image, 0, 0, toile.width, toile.height);
      const octets = new Uint8Array(await (await toile.convertToBlob({ type: "image/webp", quality: q })).arrayBuffer());
      return btoa(Array.from(octets, (o) => String.fromCharCode(o)).join(""));
    },
    [png.toString("base64"), largeur, qualite],
  );
  return Buffer.from(url, "base64");
}

await Promise.all(
  formats.flatMap((format) => ["sombre", "clair"].map((mode) => ({ ...format, mode }))).map(async ({ suffixe, width, height, echelle, place, mode }) => {
    const contexte = await navigateur.newContext({ viewport: { width, height }, deviceScaleFactor: echelle, bypassCSP: true });
    const page = await contexte.newPage();
    await page.addInitScript(
      ([m, css]) => {
        localStorage.setItem("mode", m);
        addEventListener("DOMContentLoaded", () => document.head.append(Object.assign(document.createElement("style"), { textContent: css })));
      },
      [mode, `${place} main > :not([data-scene]) { visibility: hidden }`],
    );
    await page.goto(`http://localhost:3300/?niveau=complet&arret`);
    await page.waitForSelector("[data-prete=true]", { state: "attached", timeout: 90_000 });
    await page.addStyleTag({ content: "header, footer { visibility: hidden }" });
    await page.waitForTimeout(2500);
    const png = await page.screenshot({ timeout: 90_000 });
    writeFileSync(`${dossier}/${suffixe}-${mode}.webp`, await enWebp(page, png, width * echelle, 0.82));
  }),
);
await navigateur.close();
