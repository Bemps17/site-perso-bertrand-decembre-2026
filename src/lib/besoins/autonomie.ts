"use server";

import { redirect } from "next/navigation";
import { adresseIp, compterEssai } from "@/lib/espace/acces";
import { ouvrirPayload } from "@/lib/espace/base";
import { empreinte } from "@/lib/espace/secrets";
import { reseau } from "@/lib/reseau";
import { calculer, enregistrerReponses } from "./besoins";
import { marquerFini, ouvrirLien } from "./liens";
import { schemaQuestion, schemaReponses } from "./schema";
import type { Question, Reponses } from "./valeurs";

/** Sur un quart d'heure. Un parcours entier fait une quinzaine d'envois, allers-retours non compris. */
const ENVOIS = { parLien: 150, parConnexion: 400 };

/** Le questionnaire vient toujours du lien, jamais d'un numéro envoyé par le navigateur. */
async function ecrire(jeton: string, reponses: Reponses, question: Question): Promise<number | null> {
  const ouvert = await ouvrirLien(jeton);
  if (!ouvert) return null;
  // Déjà terminé, dans un autre onglet par exemple : on montre le résumé.
  if (ouvert.fini) redirect(`/espace/besoins/${jeton}`);
  const r = schemaReponses.safeParse(reponses);
  const q = schemaQuestion.safeParse(question);
  if (!r.success || !q.success) return null;
  const limites = { [empreinte(`besoin ${ouvert.id}`)]: ENVOIS.parLien, [empreinte(`besoins ip ${reseau(await adresseIp())}`)]: ENVOIS.parConnexion };
  if (!(await compterEssai(limites))) return null;
  return (await enregistrerReponses(await ouvrirPayload(), ouvert.id, r.data, q.data, true)) ? ouvert.id : null;
}

export async function enregistrerSeul(jeton: string, reponses: Reponses, question: Question): Promise<boolean> {
  return (await ecrire(jeton, reponses, question)) !== null;
}

/** Calcule le projet pour Bertrand. Le client n'en reçoit rien. */
export async function terminerSeul(jeton: string, reponses: Reponses, question: Question): Promise<boolean> {
  const id = await ecrire(jeton, reponses, question);
  if (id === null) return false;
  const payload = await ouvrirPayload();
  await calculer(payload, id);
  await marquerFini(payload, id);
  redirect(`/espace/besoins/${jeton}`);
}
