/**
 * Essaie le stockage privé des clients comme le ferait un navigateur : envoi, taille, téléchargement, effacement.
 * Contrôle aussi qu'il ne se lit pas sans autorisation. Lancé avec l'installation de la base, car il n'est joignable que depuis Vercel.
 */
import { randomUUID } from "node:crypto";
import { adresseDEnvoi, effacer, LOCAL, tailleRecue, telecharger } from "@/lib/espace/depot";

if (!LOCAL) {
  const cle = randomUUID();
  const texte = "essai";
  const adresse = await adresseDEnvoi(cle, "text/plain", texte.length);
  const { origin, pathname } = new URL(adresse);
  const envoyer = (corps: string) => fetch(adresse, { method: "PUT", headers: { "Content-Type": "text/plain", Origin: "https://exemple.fr" }, body: corps });
  const tropGros = await envoyer(`${texte} trop long`);
  const envoi = await envoyer(texte);
  const permission = await fetch(adresse, { method: "OPTIONS", headers: { Origin: "https://exemple.fr", "Access-Control-Request-Method": "PUT", "Access-Control-Request-Headers": "content-type" } });
  const taille = await tailleRecue(cle);
  const recu = await fetch((await telecharger(cle, "Été.txt", "text/plain")).headers.get("Location")!);
  const sansCle = await fetch(origin + pathname);
  const bilan = {
    "refuse une autre taille": !tropGros.ok,
    envoi: envoi.ok,
    "envoi depuis un navigateur": permission.headers.get("access-control-allow-origin") !== null,
    taille: taille === texte.length,
    "téléchargement": (await recu.text()) === texte && (recu.headers.get("content-disposition") ?? "").startsWith("attachment"),
    "fermé sans autorisation": !sansCle.ok,
    effacement: await effacer([cle]).then(() => tailleRecue(cle)).then((t) => t === null),
  };
  console.log("Stockage des clients :", JSON.stringify(bilan));
  if (Object.values(bilan).includes(false)) process.exitCode = 1;
}
process.exit();
