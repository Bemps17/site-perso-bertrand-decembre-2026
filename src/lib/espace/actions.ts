"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { after } from "next/server";
import * as z from "zod/mini";
import { reglesMotDePasse } from "@/cms/regles";
import { CONNEXION, ECHANGES, INVITATION, SIGNER } from "@/content/espace";
import { garderPdfs } from "@/lib/documents/copies";
import { accepterInvitation, connecter, deconnecter, exigerClient, lireInvitation, origineDeLaRequete } from "./acces";
import { confirmerFichier, envoyerMessage, preparerFichier, retirerFichier, type Envoi } from "./echanges";
import { MESSAGE_MAX } from "./regles";
import { signer } from "./signature";

/** Tout ce qu'un client peut faire. Son numéro vient de sa session : rien dans la demande ne peut désigner un autre client. */
const email = z.string().check(z.trim(), z.toLowerCase(), z.maxLength(200), z.email());
const secret = z.string().check(z.maxLength(200));
const numero = z.int().check(z.positive(), z.maximum(2_147_483_647));
const rafraichir = () => revalidatePath("/espace", "layout");

export type EtatAcces = { erreur?: string; champ?: "email" | "motDePasse"; email?: string };

export async function entrer(_: EtatAcces, formulaire: FormData): Promise<EtatAcces> {
  const lu = z.safeParse(z.object({ email, motDePasse: secret }), Object.fromEntries(formulaire));
  const saisi = String(formulaire.get("email") ?? "").slice(0, 200);
  if (!lu.success || !lu.data.motDePasse) return { erreur: CONNEXION.faux, email: saisi };
  const resultat = await connecter(lu.data.email, lu.data.motDePasse);
  if (resultat !== "ok") return { erreur: CONNEXION[resultat], email: saisi };
  redirect("/espace");
}

export async function ouvrirEspace(jeton: string, _: EtatAcces, formulaire: FormData): Promise<EtatAcces> {
  const invite = await lireInvitation(String(jeton));
  if (!invite) return { erreur: INVITATION.perimee };
  const saisi = String(formulaire.get("email") ?? "").slice(0, 200);
  const adresse = z.safeParse(email, saisi);
  if (!adresse.success) return { erreur: INVITATION.emailFaux, champ: "email", email: saisi };
  const motDePasse = z.safeParse(secret, formulaire.get("motDePasse"));
  const regles = motDePasse.success ? reglesMotDePasse(motDePasse.data, adresse.data, invite.nom) : { longueur: false, original: false };
  if (!motDePasse.success || !regles.longueur || !regles.original)
    return { erreur: regles.longueur ? INVITATION.tropCourant : INVITATION.tropCourt, champ: "motDePasse", email: saisi };
  const resultat = await accepterInvitation(String(jeton), adresse.data, motDePasse.data);
  if (resultat === "prise") return { erreur: INVITATION.prise, champ: "email", email: saisi };
  if (resultat === "perimee") return { erreur: INVITATION.perimee };
  redirect("/espace");
}

export async function sortir() {
  await deconnecter();
  redirect("/espace/connexion");
}

/** `envois` change après chaque message parti : le formulaire se vide. */
export type EtatMessage = { envois: number; erreur?: string; texte?: string };

export async function ecrire(etat: EtatMessage, formulaire: FormData): Promise<EtatMessage> {
  const { payload, session } = await exigerClient();
  const texte = z.safeParse(z.string().check(z.trim(), z.minLength(1), z.maxLength(MESSAGE_MAX)), formulaire.get("texte"));
  if (!texte.success) return { ...etat, erreur: ECHANGES.rate, texte: String(formulaire.get("texte") ?? "") };
  if (!(await envoyerMessage(payload, session.client, true, texte.data))) return { ...etat, erreur: ECHANGES.trop, texte: texte.data };
  rafraichir();
  return { envois: etat.envois + 1 };
}

export async function preparer(nom: string, taille: number): Promise<Envoi> {
  const { payload, session } = await exigerClient();
  return preparerFichier(payload, session.client, true, z.string().parse(nom), z.number().parse(taille));
}

export async function confirmer(id: number): Promise<boolean> {
  const { payload, session } = await exigerClient();
  const recu = await confirmerFichier(payload, session.client, true, numero.parse(id));
  rafraichir();
  return recu;
}

export async function retirer(id: number): Promise<void> {
  const { payload, session } = await exigerClient();
  await retirerFichier(payload, session.client, true, numero.parse(id));
  rafraichir();
}

export type EtatSignature = { erreur?: string; champ?: "nom" | "accord"; nom?: string };

export async function signerDevis(id: number, _: EtatSignature, formulaire: FormData): Promise<EtatSignature> {
  const { payload, session } = await exigerClient();
  const saisi = String(formulaire.get("nom") ?? "").slice(0, 200);
  const nom = z.safeParse(z.string().check(z.trim(), z.minLength(3), z.maxLength(120), z.regex(/\p{L}.*\s.*\p{L}/u)), saisi);
  if (!nom.success) return { erreur: SIGNER.nomFaux, champ: "nom", nom: saisi };
  if (formulaire.get("accord") !== "oui") return { erreur: SIGNER.accordFaux, champ: "accord", nom: saisi };
  if (!(await signer(payload, session, numero.parse(id), nom.data, await origineDeLaRequete()))) return { erreur: SIGNER.echec, nom: saisi };
  after(() => garderPdfs(payload));
  rafraichir();
  return {};
}
