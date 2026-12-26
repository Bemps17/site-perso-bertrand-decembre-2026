"use server";

import { exigerConnexion } from "@/cms/session";
import { couperIA, creerCle } from "@/lib/ia/acces";

/** La clé n'est rendue qu'ici, une seule fois. */
export async function relierIA(): Promise<string> {
  return creerCle(await exigerConnexion());
}

export async function couperAccesIA(): Promise<void> {
  await couperIA(await exigerConnexion());
}
