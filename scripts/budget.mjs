// Poids du JavaScript chargé d'emblée par l'accueil. Limite : docs/ARCHITECTURE.md.
import { readFileSync } from "node:fs";
import { gzipSync } from "node:zlib";

const LIMITE_KO = 170;
const html = readFileSync(".next/server/app/index.html", "utf8");
const balises = [...html.matchAll(/<script\b[^>]*>/g)].map(([balise]) => balise);
const fichiers = new Set(
  balises
    .filter((balise) => !/nomodule/i.test(balise)) // réservé aux navigateurs anciens
    .map((balise) => balise.match(/src="\/_next\/([^"?]+)/)?.[1])
    .filter(Boolean),
);
if (fichiers.size === 0) throw new Error("Aucun script trouvé : le format de la page a changé.");

let octets = 0;
for (const fichier of fichiers) octets += gzipSync(readFileSync(`.next/${fichier}`)).length;

const ko = octets / 1024;
console.log(`JavaScript initial de l'accueil : ${ko.toFixed(1)} Ko compressés (limite ${LIMITE_KO} Ko)`);
if (ko > LIMITE_KO) process.exit(1);
