// Fabrique les images fixes à partir des scènes elles-mêmes.
// Lancer d'abord `pnpm build && pnpm start -p 3300`, puis : node scripts/images-fixes.mjs aube|atelier
import { mkdirSync, writeFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const adresses = { aube: "lever-de-soleil", atelier: "atelier-en-orbite" };
const nom = process.argv[2];
if (!(nom in adresses)) throw new Error("Scène attendue : aube ou atelier");

const dossier = "public/media/prototypes";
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
    await page.goto(`http://localhost:3300/prototypes/${adresses[nom]}?niveau=complet&arret`);
    await page.waitForSelector("[data-prete=true]", { state: "attached", timeout: 90_000 });
    await page.addStyleTag({ content: "main > section, nextjs-portal { visibility: hidden } [data-scene] { visibility: visible }" });
    await page.waitForTimeout(2500);
    const png = await page.screenshot({ timeout: 90_000 });
    writeFileSync(`${dossier}/${nom}-${suffixe}.webp`, await enWebp(page, png, width * echelle, 0.82));
    if (nom === "aube" && suffixe === "paysage") {
      writeFileSync(`${dossier}/aube-vignette.webp`, await enWebp(page, png, 1024, 0.8));
    }
  }),
);
await navigateur.close();
