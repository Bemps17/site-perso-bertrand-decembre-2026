"use server";

import { revalidatePath } from "next/cache";
import { exigerConnexion } from "@/cms/session";
import { CLE_POSTHOG, PANNES_POSTHOG } from "@/content/admin/visites";
import { ErreurPosthog, garderCle, oublierCle } from "@/lib/visites/posthog";

export async function enregistrerCle(_: { erreur?: string }, formulaire: FormData): Promise<{ erreur?: string }> {
  const payload = await exigerConnexion();
  const cle = String(formulaire.get("cle") ?? "").trim();
  if (!/^phx_[A-Za-z0-9_-]{20,200}$/.test(cle)) return { erreur: CLE_POSTHOG.format };
  try {
    await garderCle(payload, cle);
  } catch (erreur) {
    if (erreur instanceof ErreurPosthog) return { erreur: PANNES_POSTHOG[erreur.raison] };
    throw erreur;
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function effacerCle() {
  await oublierCle(await exigerConnexion());
  revalidatePath("/admin", "layout");
}
