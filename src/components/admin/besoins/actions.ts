"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { CATALOGUE } from "@/content/besoins/catalogue";
import { calculer, creerBesoin, enregistrerReponses, garderNotes, garderPrix, garderProposition, garderReleves, lierDevis, lireBesoin, rouvrir, supprimerBesoin } from "@/lib/besoins/besoins";
import { lireReleves } from "@/lib/besoins/comparatif";
import { eteindreLien, nouveauLien } from "@/lib/besoins/liens";
import { lirePrix } from "@/lib/besoins/prix";
import { lireProposition, type FauteProposition } from "@/lib/besoins/proposition";
import { schemaQuestion, schemaReponses } from "@/lib/besoins/schema";
import type { Question, Reponses } from "@/lib/besoins/valeurs";
import { jourDe } from "@/lib/clients/regles";

const numero = z.coerce.number().check(z.int(), z.positive(), z.maximum(2_147_483_647));
const ouvrir = async (formulaire: FormData) => ({ payload: await exigerConnexion(), id: numero.parse(formulaire.get("id")) });
const mots = (formulaire: FormData) => Object.fromEntries([...formulaire].filter((c): c is [string, string] => typeof c[1] === "string"));
const rafraichir = () => revalidatePath("/admin", "layout");

export async function commencerEntretien(formulaire: FormData) {
  const payload = await exigerConnexion();
  const id = await creerBesoin(payload, numero.parse(formulaire.get("client")));
  rafraichir();
  redirect(`/admin/besoins/${id}/questions`);
}

/** Le client répondra seul : le questionnaire naît vide, puis Bertrand crée le lien. */
export async function preparerEnvoi(formulaire: FormData) {
  const payload = await exigerConnexion();
  const id = await creerBesoin(payload, numero.parse(formulaire.get("client")));
  rafraichir();
  redirect(`/admin/besoins/${id}`);
}

/** Le lien secret ne s'affiche qu'une fois : la base n'en garde que l'empreinte. */
export async function creerLien(id: number): Promise<string | null> {
  const payload = await exigerConnexion();
  const jeton = await nouveauLien(payload, numero.parse(id));
  rafraichir();
  return jeton;
}

export async function desactiverLien(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await eteindreLien(payload, id);
  rafraichir();
}

async function ecrire(id: number, reponses: Reponses, question: Question) {
  const payload = await exigerConnexion();
  const besoin = numero.parse(id);
  const ecrit = await enregistrerReponses(payload, besoin, schemaReponses.parse(reponses), schemaQuestion.parse(question));
  return { payload, besoin, ecrit };
}

export async function enregistrerEntretien(id: number, reponses: Reponses, question: Question): Promise<boolean> {
  const { ecrit } = await ecrire(id, reponses, question);
  // Sans cela, « précédent » du navigateur montrerait d'anciennes réponses, et les réenregistrerait.
  rafraichir();
  return ecrit;
}

export async function terminerEntretien(id: number, reponses: Reponses, question: Question): Promise<boolean> {
  const { payload, besoin, ecrit } = await ecrire(id, reponses, question);
  if (!ecrit) return false;
  await calculer(payload, besoin);
  rafraichir();
  redirect(`/admin/besoins/${besoin}`);
}

export async function refaireCalcul(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await calculer(payload, id, true);
  rafraichir();
}

export type EtatProposition = { faute?: FauteProposition | "change"; champ?: string; fait?: boolean };
export async function enregistrerProposition(id: number, formulaire: FormData, valider: boolean): Promise<EtatProposition> {
  const payload = await exigerConnexion();
  const besoin = await lireBesoin(payload, numero.parse(id));
  if (!besoin?.proposition) return { faute: "change" };
  const lecture = lireProposition(mots(formulaire), besoin.proposition.projets.length);
  if ("faute" in lecture) return lecture;
  if (!(await garderProposition(payload, besoin.id, lecture.proposition, z.boolean().parse(valider)))) return { faute: "change" };
  rafraichir();
  return { fait: true };
}

export async function rouvrirProposition(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await rouvrir(payload, id);
  rafraichir();
}

export async function enregistrerNotes(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await garderNotes(payload, id, z.string().check(z.trim(), z.maxLength(5000)).parse(formulaire.get("notes")));
  rafraichir();
}

export async function choisirDevis(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const devis = formulaire.get("devis");
  await lierDevis(payload, id, devis ? numero.parse(devis) : null);
  rafraichir();
}

export async function supprimerQuestionnaire(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const besoin = await lireBesoin(payload, id);
  await supprimerBesoin(payload, id);
  rafraichir();
  redirect(besoin ? `/admin/clients/${besoin.client}` : "/admin/besoins");
}

export type EtatPrix = { fautes?: string[]; fait?: boolean };
export async function enregistrerPrix(formulaire: FormData): Promise<EtatPrix> {
  const payload = await exigerConnexion();
  const lecture = lirePrix(CATALOGUE, mots(formulaire), jourDe(new Date()));
  if ("fautes" in lecture) return lecture;
  await garderPrix(payload, lecture.prix);
  rafraichir();
  return { fait: true };
}

export async function enregistrerReleves(formulaire: FormData): Promise<EtatPrix> {
  const payload = await exigerConnexion();
  const lecture = lireReleves(mots(formulaire), jourDe(new Date()));
  if ("fautes" in lecture) return lecture;
  await garderReleves(payload, lecture.releves);
  rafraichir();
  return { fait: true };
}
