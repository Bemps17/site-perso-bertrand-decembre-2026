// Rend les logos en PNG transparents, pour scripts/charte.py : node scripts/charte-png.mjs <dossier de sortie>
import { readdirSync, readFileSync } from "node:fs";
import { chromium } from "@playwright/test";

const source = "public/charte/logos";
const navigateur = await chromium.launch({ executablePath: process.env.PW_CHROMIUM });
const page = await navigateur.newPage();
for (const fichier of readdirSync(source)) {
  const svg = readFileSync(`${source}/${fichier}`, "utf8");
  const [, , l, h] = svg.match(/viewBox="([^"]+)"/)[1].split(" ").map(Number);
  const large = /icone|miniature|cameleon|bf-orange/.test(fichier) ? 1024 : 2000;
  await page.setViewportSize({ width: large, height: Math.round((large * h) / l) });
  await page.setContent(`<style>body{margin:0}svg{display:block;width:100vw;height:100vh}</style>${svg}`);
  await page.screenshot({ path: `${process.argv[2]}/${fichier.replace("svg", "png")}`, omitBackground: true });
}
await navigateur.close();
