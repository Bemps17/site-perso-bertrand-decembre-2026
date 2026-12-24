"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod/mini";
import { ETIQUETTES, actualiser } from "@/cms/actualiser";
import { AVIS_CLIENT } from "@/content/avis";
import { exigerClient } from "@/lib/espace/acces";
import { accorderLogo, ecrireAvis, reprendreLogo, retirerAvis } from "./avis";
import { AVIS_MAX } from "./regles";

/** Ce qu'un client fait de son avis et de son logo. Son numéro vient de sa session. */
const rafraichir = () => {
  actualiser(ETIQUETTES.avis);
  revalidatePath("/espace", "layout");
};
const mots = (min: number, max: number) => z.string().check(z.trim(), z.minLength(min), z.maxLength(max));

export type SaisieAvis = { texte: string; auteur: string; fonction: string };
export type EtatAvis = { champ?: "texte" | "auteur" | "accord"; saisie?: SaisieAvis };

export async function envoyerAvis(_: EtatAvis, formulaire: FormData): Promise<EtatAvis> {
  const { payload, session } = await exigerClient();
  const brut = (nom: string, max: number) => String(formulaire.get(nom) ?? "").slice(0, max);
  const saisie = { texte: brut("texte", 5000).replace(/\r\n/g, "\n"), auteur: brut("auteur", 200), fonction: brut("fonction", 200) };
  const texte = z.safeParse(mots(3, AVIS_MAX), saisie.texte);
  if (!texte.success) return { champ: "texte", saisie };
  const auteur = z.safeParse(mots(2, 80), saisie.auteur);
  if (!auteur.success) return { champ: "auteur", saisie };
  if (formulaire.get("accord") !== "oui") return { champ: "accord", saisie };
  await ecrireAvis(payload, session.client, { texte: texte.data, auteur: auteur.data, fonction: saisie.fonction.trim().slice(0, 100), accord: AVIS_CLIENT.accord });
  rafraichir();
  return {};
}

export async function effacerAvis() {
  const { payload, session } = await exigerClient();
  await retirerAvis(payload, session.client);
  rafraichir();
}

export async function donnerLogo() {
  const { payload, session } = await exigerClient();
  await accorderLogo(payload, session.client, session.entreprise, AVIS_CLIENT.logo.accord(session.entreprise));
  rafraichir();
}

export async function retirerAccordLogo() {
  const { payload, session } = await exigerClient();
  await reprendreLogo(payload, session.client);
  rafraichir();
}
