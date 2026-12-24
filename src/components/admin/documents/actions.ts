"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { EDITEUR } from "@/content/admin/documents";
import { annulerParAvoir, commencer, enregistrer, facturer, finaliser, payer, refaire, repondre, supprimerBrouillon } from "@/lib/documents/documents";
import { garderPdfs } from "@/lib/documents/copies";
import { MOYENS, schemaContenu } from "@/lib/documents/regles";

const numero = z.coerce.number().check(z.int(), z.positive(), z.maximum(2_147_483_647));
const jour = z.string().check(z.regex(/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/));

const ouvrir = async (formulaire: FormData) => ({ payload: await exigerConnexion(), id: numero.parse(formulaire.get("id")) });
const rafraichir = () => revalidatePath("/admin", "layout");
const vers = (id: number, suite = "") => redirect(`/admin/documents/${id}${suite}`);

export async function creer(formulaire: FormData) {
  const payload = await exigerConnexion();
  const client = numero.parse(formulaire.get("client"));
  const id = await commencer(payload, client, z.enum(["devis", "facture"]).parse(formulaire.get("sorte")));
  rafraichir();
  vers(id, "/modifier");
}

export type EtatEditeur = { erreur?: string };

export async function garderBrouillon(_: EtatEditeur, formulaire: FormData): Promise<EtatEditeur> {
  const { payload, id } = await ouvrir(formulaire);
  let recu: unknown;
  try {
    recu = JSON.parse(String(formulaire.get("contenu")));
  } catch {
    return { erreur: EDITEUR.erreur };
  }
  const lecture = schemaContenu.safeParse(recu);
  if (!lecture.success) return { erreur: EDITEUR.erreur };
  if (!(await enregistrer(payload, id, lecture.data))) return { erreur: EDITEUR.change };
  rafraichir();
  return vers(id);
}

export async function jeterBrouillon(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await supprimerBrouillon(payload, id);
  rafraichir();
  redirect("/admin/documents");
}

export async function finaliserDocument(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await finaliser(payload, id);
  after(() => garderPdfs(payload));
  rafraichir();
}

export async function noterReponse(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await repondre(payload, id, z.enum(["accepte", "refuse", "emis"]).parse(formulaire.get("reponse")));
  rafraichir();
}

export async function refaireDevis(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const nouveau = await refaire(payload, id);
  rafraichir();
  vers(nouveau, "/modifier");
}

export async function facturerDevis(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const facture = await facturer(payload, id, z.enum(["acompte", "reste"]).parse(formulaire.get("quoi")));
  rafraichir();
  vers(facture);
}

export async function noterPaiement(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const paiement = formulaire.get("non") ? null : { jour: jour.parse(formulaire.get("jour")), moyen: z.enum(MOYENS).parse(formulaire.get("moyen")) };
  await payer(payload, id, paiement);
  rafraichir();
}

export async function annulerFacture(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  const avoir = await annulerParAvoir(payload, id);
  after(() => garderPdfs(payload));
  rafraichir();
  vers(avoir);
}
