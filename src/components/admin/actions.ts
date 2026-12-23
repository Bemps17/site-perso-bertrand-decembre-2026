"use server";

import config from "@payload-config";
import { headers } from "next/headers";
import { revalidatePath } from "next/cache";
import { getPayload } from "payload";
import * as z from "zod/mini";
import { noterTraitee, supprimerDemande } from "@/lib/contact/demandes";

const cible = z.object({ sorte: z.enum(["rappel", "devis"]), id: z.string().check(z.regex(/^\d{1,18}$/)) });

/** Une action serveur est une adresse publique : chacune revérifie qui l'appelle. */
async function ouvrir(formulaire: FormData) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) throw new Error("Connexion requise");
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
