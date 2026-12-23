"use server";

import { headers } from "next/headers";
import { compterRecents, empreinteIp, enregistrer, noterCourriel } from "./base";
import { envoyerCourriel } from "./courriel";
import { traiterRappel, type ResultatRappel } from "./rappel";
import { schemaRappel } from "./schema";

/** Un humain met plus d'une seconde à ouvrir la fenêtre et taper un numéro. */
const DUREE_MINIMALE = 1000;

export async function demanderRappel(saisie: unknown, controle: unknown): Promise<ResultatRappel> {
  const { piege, duree } = (controle ?? {}) as { piege?: unknown; duree?: unknown };
  if (piege !== "" || typeof duree !== "number" || !(duree >= DUREE_MINIMALE)) return { ok: false, raison: "echec" };

  const demande = schemaRappel.safeParse(saisie);
  if (!demande.success) return { ok: false, raison: "telephone" };

  const ip = (await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue";
  return traiterRappel(demande.data, empreinteIp(ip), {
    compterRecents,
    enregistrer,
    noterCourriel,
    envoyer: envoyerCourriel,
    // Le message d'une erreur peut contenir le numéro : on ne garde que son code.
    signaler: (code, erreur) => {
      const detail = (erreur as { code?: unknown } | null)?.code;
      console.error(code, typeof detail === "string" ? detail : (erreur as Error)?.name);
    },
  });
}
