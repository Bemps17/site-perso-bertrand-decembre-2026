"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { effacerErreur } from "@/lib/erreurs/lire";

/** Réglée : la ligne disparaît. Si l'erreur revient, elle réapparaît toute seule. */
export async function marquerReglee(formulaire: FormData) {
  const payload = await exigerConnexion();
  await effacerErreur(payload, z.coerce.number().check(z.int(), z.positive()).parse(formulaire.get("id")));
  revalidatePath("/admin", "layout");
}
