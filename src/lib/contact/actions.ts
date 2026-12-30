"use server";

import { headers } from "next/headers";
import { after } from "next/server";
import { noterErreur } from "@/lib/erreurs/journal";
import { compterRecents, empreinteIp, enregistrerDevis, enregistrerRappel, noterCourriel } from "./base";
import { courrielDevis, courrielRappel } from "./courriel";
import { traiterDemande, type Resultat } from "./demande";
import { schemaDevis, schemaRappel } from "./schema";

/** Un humain met plus d'une seconde à ouvrir la fenêtre et taper un numéro. */
const DUREE_MINIMALE = 1000;

export async function demanderRappel(saisie: unknown, controle: unknown): Promise<Resultat> {
  if (estUnRobot(controle)) return { ok: false, raison: "echec" };
  const demande = schemaRappel.safeParse(saisie);
  if (!demande.success) return { ok: false, raison: "saisie" };
  return traiterDemande(demande.data, await empreinte(), {
    compterRecents: (e) => compterRecents("rappels", e),
    enregistrer: enregistrerRappel,
    noterCourriel: (id, etat) => noterCourriel("rappels", id, etat),
    envoyer: courrielRappel,
    signaler,
  });
}

export async function demanderDevis(saisie: unknown, controle: unknown): Promise<Resultat> {
  if (estUnRobot(controle)) return { ok: false, raison: "echec" };
  const demande = schemaDevis.safeParse(saisie);
  if (!demande.success) return { ok: false, raison: "saisie" };
  return traiterDemande(demande.data, await empreinte(), {
    compterRecents: (e) => compterRecents("devis", e),
    enregistrer: enregistrerDevis,
    noterCourriel: (id, etat) => noterCourriel("devis", id, etat),
    envoyer: courrielDevis,
    signaler,
  });
}

function estUnRobot(controle: unknown): boolean {
  const { piege, duree } = (controle ?? {}) as { piege?: unknown; duree?: unknown };
  return piege !== "" || typeof duree !== "number" || !(duree >= DUREE_MINIMALE);
}

async function empreinte(): Promise<string> {
  return empreinteIp((await headers()).get("x-forwarded-for")?.split(",")[0]?.trim() || "inconnue");
}

/** Le message d'une erreur peut contenir un numéro : on ne garde que son code. */
function signaler(code: string, erreur: unknown) {
  const detail = (erreur as { code?: unknown } | null)?.code;
  console.error(code, typeof detail === "string" ? detail : (erreur as Error)?.name);
  // Tant qu'aucun e-mail n'est branché, son absence n'est pas une panne.
  if (code === "demande_courriel" && !process.env.RESEND_API_KEY) return;
  after(() => noterErreur(code === "demande_courriel" ? "courriel" : "demande", code, erreur));
}
