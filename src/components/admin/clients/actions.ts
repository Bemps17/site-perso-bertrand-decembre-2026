"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import * as z from "zod/mini";
import { exigerConnexion } from "@/cms/session";
import { ETAPE, FICHE, IMPORT } from "@/content/admin/clients";
import { echeances, lignesPrecisions, typesProjet } from "@/content/devis";
import { creneaux } from "@/content/contact";
import { chercherEntreprises } from "@/lib/clients/annuaire";
import { decoder, lignesDuFichier } from "@/lib/clients/fichier";
import {
  ajouterPlusieurs, changerEtape, creerClient, ficheDepuisDemande, fixerSuite, garderUnAn, modifierClient, noterEchange, opposer, suiteLe, supprimerClient, trouverDouble,
} from "@/lib/clients/fiches";
import { echeanceDans, lireFiche, type ChampFiche, type Fiche } from "@/lib/clients/regles";
import { CONTACTS, DELAIS, ETAPES, type Delai } from "@/lib/clients/valeurs";
import { numeroLisible } from "@/lib/contact/affichage";
import { lireDemande, noterTraitee, type Demande } from "@/lib/contact/demandes";
import { lireRecherche } from "./adresses";

const numero = z.coerce.number().check(z.int(), z.positive(), z.maximum(2_147_483_647));
const court = z.string().check(z.trim(), z.maxLength(200));
const delais = Object.keys(DELAIS) as [Delai, ...Delai[]];
const jour = z.string().check(z.regex(/^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/));

const ouvrir = async (formulaire: FormData) => ({ payload: await exigerConnexion(), id: numero.parse(formulaire.get("id")), saisie: Object.fromEntries(formulaire) });
const rafraichir = () => revalidatePath("/admin", "layout");

export type EtatFiche = { erreurs?: Partial<Record<ChampFiche, string>>; double?: { id: number; nom: string }; saisie?: Record<string, string> };

export async function enregistrerFiche(_: EtatFiche, formulaire: FormData): Promise<EtatFiche> {
  const payload = await exigerConnexion();
  const saisie = Object.fromEntries([...formulaire].filter((c): c is [string, string] => typeof c[1] === "string"));
  const existante = saisie.id ? numero.parse(saisie.id) : 0;
  const lecture = lireFiche(saisie);
  if (!lecture.ok) {
    const { erreurs } = FICHE;
    return { saisie, erreurs: Object.fromEntries(lecture.champs.map((c) => [c, c in erreurs ? erreurs[c as keyof typeof erreurs] : erreurs.autre])) };
  }
  const double = await trouverDouble(payload, lecture.fiche, existante);
  if (double) return { saisie, double };
  const id = existante || (await creerClient(payload, lecture.fiche, { origine: "saisie" }));
  if (existante) await modifierClient(payload, id, lecture.fiche);
  rafraichir();
  redirect(`/admin/clients/${id}`);
}

const schemaEchange = z.object({
  contact: z.enum(CONTACTS),
  texte: z.string().check(z.trim(), z.maxLength(5000)),
  delai: z.union([z.literal(""), z.enum(delais)]),
});

export async function noter(formulaire: FormData) {
  const { payload, id, saisie } = await ouvrir(formulaire);
  const { contact, texte, delai } = schemaEchange.parse(saisie);
  await noterEchange(payload, id, contact, texte, delai ? { action: FICHE.suiteDefaut, actionLe: echeanceDans(delai) } : undefined);
  rafraichir();
}

export async function choisirEtape(formulaire: FormData) {
  const { payload, id, saisie } = await ouvrir(formulaire);
  const etape = z.enum(ETAPES).parse(saisie.etape);
  await changerEtape(payload, id, etape, ETAPE[etape]);
  rafraichir();
}

export async function prevoir(formulaire: FormData) {
  const { payload, id, saisie } = await ouvrir(formulaire);
  const action = court.parse(saisie.action) || FICHE.suiteDefaut;
  const delai = z.safeParse(z.enum(delais), saisie.delai);
  const precis = z.safeParse(jour, saisie.jour);
  if (delai.success) await fixerSuite(payload, id, { action, actionLe: echeanceDans(delai.data) });
  else if (precis.success) await fixerSuite(payload, id, suiteLe(action, precis.data));
  rafraichir();
}

export async function suiteFaite(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await fixerSuite(payload, id, { action: null, actionLe: null });
  rafraichir();
}

export async function garder(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await garderUnAn(payload, id);
  rafraichir();
}

export async function noterOpposition(formulaire: FormData) {
  const { payload, id, saisie } = await ouvrir(formulaire);
  await opposer(payload, id, saisie.oui === "1");
  rafraichir();
}

export async function supprimerFiche(formulaire: FormData) {
  const { payload, id } = await ouvrir(formulaire);
  await supprimerClient(payload, id);
  rafraichir();
  redirect("/admin/clients");
}

/** Avec une entreprise, la fiche porte son nom et la personne en devient l'interlocuteur. */
function ficheDeDevis({ nom, telephone, email, precisions: p }: Demande & { sorte: "devis" }): Fiche {
  const fiche: Fiche = { nom: p.entreprise ?? nom, interlocuteur: p.entreprise && nom, telephone: telephone ?? undefined, email: email?.toLowerCase() };
  // L'adresse du site est écrite librement par le visiteur : elle reste dans l'historique si elle n'est pas valable.
  const avecSite = lireFiche({ ...fiche, site: p.siteActuel });
  return avecSite.ok ? avecSite.fiche : fiche;
}

export async function creerDepuisDemande(formulaire: FormData) {
  const { payload, id, saisie } = await ouvrir(formulaire);
  const d = await lireDemande(payload, z.enum(["rappel", "devis"]).parse(saisie.sorte), String(id));
  if (!d) return rafraichir();
  const fiche: Fiche =
    d.sorte === "devis"
      ? ficheDeDevis(d)
      : { nom: d.telephone ? numeroLisible(d.telephone) : "Rappel", telephone: d.telephone ?? undefined };
  const texte =
    d.sorte === "devis"
      ? [typesProjet[d.type_projet], d.besoin, ...lignesPrecisions(d.precisions), d.echeance && echeances[d.echeance]].filter(Boolean).join("\n")
      : d.creneau
        ? `Plutôt : ${creneaux[d.creneau].toLowerCase()}`
        : "";
  const client = await ficheDepuisDemande(payload, {
    cle: `${d.sorte}-${d.id}`,
    creeLe: d.cree_le,
    traitee: d.traite_le !== null,
    texte,
    fiche,
    action: d.sorte === "devis" ? "Répondre à sa demande de devis" : "Le rappeler",
  });
  // La suite se passe sur la fiche : la demande ne doit pas attendre à deux endroits.
  if (!d.traite_le) await noterTraitee(payload, d.sorte, d.id, true);
  rafraichir();
  redirect(`/admin/clients/${client}`);
}

/** L'annuaire est relu ici : le navigateur n'envoie que les SIRET cochés. */
export async function ajouterEntreprises(formulaire: FormData) {
  const payload = await exigerConnexion();
  const recherche = lireRecherche(Object.fromEntries(formulaire));
  const coches = new Set(formulaire.getAll("siret").map(String));
  const reponse = await chercherEntreprises(recherche);
  if (reponse.ok && coches.size > 0) {
    const fiches = reponse.entreprises
      .filter((e) => coches.has(e.siret) && !e.refus)
      .map(({ siret, nom, adresse, codePostal, ville, metier, naf }) => ({
        naf,
        fiche: { siret, nom, adresse: adresse ?? undefined, codePostal: codePostal ?? undefined, ville: ville ?? undefined, metier: metier ?? undefined },
      }));
    await ajouterPlusieurs(payload, fiches, "annuaire", "API Recherche d’entreprises");
  }
  rafraichir();
}

export type EtatImport = { erreur?: string; bilan?: string; fausses?: { numero: number; texte: string }[] };

export async function importerFichier(_: EtatImport, formulaire: FormData): Promise<EtatImport> {
  const payload = await exigerConnexion();
  const fichier = formulaire.get("fichier");
  if (!(fichier instanceof File) || fichier.size === 0) return { erreur: IMPORT.vide };
  if (fichier.size > 1_000_000) return { erreur: IMPORT.tropGros };
  const lignes = lignesDuFichier(decoder(await fichier.arrayBuffer())).slice(0, 2000);
  if (lignes.length === 0) return { erreur: IMPORT.vide };
  const bonnes: { fiche: Fiche }[] = [];
  const fausses: { numero: number; texte: string }[] = [];
  for (const { numero, saisie } of lignes) {
    const lecture = lireFiche(saisie);
    if (lecture.ok) bonnes.push({ fiche: lecture.fiche });
    else fausses.push({ numero, texte: lecture.champs.map((c) => FICHE.champs[c]).join(", ") });
  }
  const { ajoutees, doubles } = await ajouterPlusieurs(payload, bonnes, "fichier", fichier.name.slice(0, 200));
  rafraichir();
  return { bilan: IMPORT.bilan(ajoutees, doubles), fausses: fausses.slice(0, 20) };
}
