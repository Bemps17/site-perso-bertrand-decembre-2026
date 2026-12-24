"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { ECHANGES } from "@/content/espace";
import { fermer, inviter } from "@/lib/espace/acces";
import type { EtatMessage } from "@/lib/espace/actions";
import { confirmerFichier, envoyerMessage, preparerFichier, retirerFichier, type Envoi } from "@/lib/espace/echanges";
import { MESSAGE_MAX } from "@/lib/espace/regles";

const numero = z.int().check(z.positive(), z.maximum(2_147_483_647));
const rafraichir = () => revalidatePath("/admin", "layout");

/** Rend le lien secret à l'écran, une seule fois : la base n'en garde que l'empreinte. */
export async function inviterClient(client: number): Promise<{ jeton: string }> {
  const payload = await exigerConnexion();
  const jeton = await inviter(payload, numero.parse(client));
  rafraichir();
  return { jeton };
}

export async function fermerAcces(client: number) {
  const payload = await exigerConnexion();
  await fermer(payload, numero.parse(client));
  rafraichir();
}

export async function ecrireAuClient(client: number, etat: EtatMessage, formulaire: FormData): Promise<EtatMessage> {
  const payload = await exigerConnexion();
  const texte = z.safeParse(z.string().check(z.trim(), z.minLength(1), z.maxLength(MESSAGE_MAX)), formulaire.get("texte"));
  if (!texte.success) return { ...etat, erreur: ECHANGES.rate, texte: String(formulaire.get("texte") ?? "") };
  await envoyerMessage(payload, numero.parse(client), false, texte.data);
  rafraichir();
  return { envois: etat.envois + 1 };
}

export async function preparerPourClient(client: number, nom: string, taille: number): Promise<Envoi> {
  const payload = await exigerConnexion();
  return preparerFichier(payload, numero.parse(client), false, z.string().parse(nom), z.number().parse(taille));
}

export async function confirmerPourClient(client: number, id: number): Promise<boolean> {
  const payload = await exigerConnexion();
  const recu = await confirmerFichier(payload, numero.parse(client), false, numero.parse(id));
  rafraichir();
  return recu;
}

export async function retirerDuClient(client: number, id: number): Promise<void> {
  const payload = await exigerConnexion();
  await retirerFichier(payload, numero.parse(client), false, numero.parse(id));
  rafraichir();
}
