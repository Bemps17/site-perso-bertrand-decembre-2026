// Fabrique l'image fixe à partir de la scène elle-même.
// Lancer d'abord `pnpm build && pnpm start -p 3300`, puis : node scripts/image-fixe.mjs
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const dossier = "public/media/aube";
const formats = [
  { suffixe: "portrait", width: 480, height: 1040, echelle: 2 },
  { suffixe: "paysage", width: 1920, height: 1200, echelle: 1 },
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
  formats.map(async ({ suffixe, width, height, echelle }) => {
    const contexte = await navigateur.newContext({ viewport: { width, height }, deviceScaleFactor: echelle, bypassCSP: true });
    const page = await contexte.newPage();
    await page.goto(`http://localhost:3300/?niveau=complet&arret`);
    await page.waitForSelector("[data-prete=true]", { state: "attached", timeout: 90_000 });
    await page.addStyleTag({ content: "main > :not([data-scene]) { visibility: hidden } [data-scene] { visibility: visible }" });
    await page.waitForTimeout(2500);
    const png = await page.screenshot({ timeout: 90_000 });
    writeFileSync(`${dossier}/${suffixe}.webp`, await enWebp(page, png, width * echelle, 0.82));
  }),
);
await navigateur.close();
