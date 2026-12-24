"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { noterTraitee, supprimerDemande } from "@/lib/contact/demandes";

const cible = z.object({ sorte: z.enum(["rappel", "devis"]), id: z.string().check(z.regex(/^\d{1,18}$/)) });

async function ouvrir(formulaire: FormData) {
  const payload = await exigerConnexion();
  return { payload, ...cible.parse(Object.fromEntries(formulaire)) };
}

export async function marquerTraitee(formulaire: FormData) {
  const { payload, sorte, id } = await ouvrir(formulaire);
  await noterTraitee(payload, sorte, id, true);
  revalidatePath("/admin", "layout");
}

export async function remettreATraiter(formulaire: FormData) {
  const { payload, sorte, id } = await ouvrir(formulaire);
  await noterTraitee(payload, sorte, id, false);
  revalidatePath("/admin", "layout");
}

export async function supprimer(formulaire: FormData) {
  const { payload, sorte, id } = await ouvrir(formulaire);
  await supprimerDemande(payload, sorte, id);
  revalidatePath("/admin", "layout");
}
