"use server";

import { revalidatePath } from "next/cache";
import type { Payload } from "payload";
import * as z from "zod/mini";
import { adresseDepuis } from "@/cms/adresse";
import { exigerConnexion } from "@/cms/session";
import { CLE, COLLER, PANNES, REDIGER } from "@/content/admin/rediger";
import { CATEGORIES, type Categorie } from "@/content/articles";
import { PAGES, SCHEMA_ARTICLE, SCHEMA_IDEES, TAILLES, consignes, idees, recherche, type Taille } from "@/lib/redaction/consignes";
import { ErreurGroq, chercherSurLeWeb, garderCle, oublierCle, redigerJson } from "@/lib/redaction/groq";
import { garderLiens, lirePlan, lireTexte, signalerChiffres, versArticle, type Plan } from "@/lib/redaction/plan";

const rubrique = z.enum(Object.keys(CATEGORIES) as [Categorie, ...Categorie[]]);
const court = (max: number) => z.string().check(z.trim(), z.maxLength(max));
const demande = z.object({
  sujet: z.string().check(z.trim(), z.minLength(3), z.maxLength(300)),
  question: court(300),
  avis: court(2000),
  liens: z.array(z.url({ protocol: /^https$/ })).check(z.maxLength(5)),
  categorie: rubrique,
  taille: z.enum(Object.keys(TAILLES) as [Taille, ...Taille[]]),
});
export type DemandeRecue = z.infer<typeof demande>;
type Echec = { erreur: string };
export type Pret = { id: number; titre: string; sources: Plan["sources"]; aVerifier: string[] };

const dire = (erreur: unknown): Echec => {
  if (erreur instanceof ErreurGroq) return { erreur: PANNES[erreur.raison] };
  // Réponse de l'IA coupée en route : ce n'est plus du JSON.
  if (erreur instanceof SyntaxError) return { erreur: PANNES.panne };
  throw erreur;
};

async function ranger(payload: Payload, plan: Plan, categorie: Categorie, origine: "ecrit" | "assiste"): Promise<Pret> {
  // Deux articles au même titre : le second prend une adresse libre.
  const base = adresseDepuis(plan.titre);
  const { docs } = await payload.find({ collection: "articles", where: { slug: { like: base } }, limit: 0, depth: 0, draft: true, select: { slug: true } });
  const prises = new Set(docs.map((d) => d.slug));
  let slug = base;
  for (let n = 2; prises.has(slug); n++) slug = `${base.slice(0, 56)}-${n}`;
  const { id } = await payload.create({ collection: "articles", draft: true, data: { ...versArticle(plan, categorie, origine), slug } });
  revalidatePath("/admin", "layout");
  return { id, titre: plan.titre, sources: plan.sources, aVerifier: plan.aVerifier };
}

export async function enregistrerCle(_: Partial<Echec>, formulaire: FormData): Promise<Partial<Echec>> {
  const payload = await exigerConnexion();
  const cle = String(formulaire.get("cle") ?? "").trim();
  if (!/^gsk_[A-Za-z0-9]{20,200}$/.test(cle)) return { erreur: CLE.format };
  try {
    await garderCle(payload, cle);
  } catch (erreur) {
    return dire(erreur);
  }
  revalidatePath("/admin", "layout");
  return {};
}

export async function effacerCle() {
  await oublierCle(await exigerConnexion());
  revalidatePath("/admin", "layout");
}

export async function proposerIdees(categorie: Categorie): Promise<{ idees: { sujet: string; question: string }[] } | Echec> {
  const payload = await exigerConnexion();
  try {
    const { docs } = await payload.find({ collection: "articles", limit: 60, depth: 0, draft: true, select: { titre: true } });
    const deja = docs.map((d) => `- ${d.titre}`).join("\n");
    const recu = await redigerJson(payload, consignes.systeme, `${idees(rubrique.parse(categorie))}\nDéjà traités, à ne pas refaire :\n${deja}`, "idees", SCHEMA_IDEES);
    const lu = z.object({ idees: z.array(z.object({ sujet: z.string(), question: z.string() })) }).safeParse(JSON.parse(recu));
    return lu.success ? { idees: lu.data.idees.slice(0, 5) } : { erreur: PANNES.panne };
  } catch (erreur) {
    return dire(erreur);
  }
}

/** Première étape. Sans résultat, l'article s'écrit quand même, sans chiffre ni source. */
export async function chercherFaits(recue: DemandeRecue): Promise<{ notes: string } | Echec> {
  const payload = await exigerConnexion();
  const jour = new Date().toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });
  try {
    return { notes: (await chercherSurLeWeb(payload, recherche(demande.parse(recue), jour))).slice(0, 6000) };
  } catch (erreur) {
    if (erreur instanceof ErreurGroq && (erreur.raison === "cle" || erreur.raison === "sans-cle")) return dire(erreur);
    if (erreur instanceof ErreurGroq) return { notes: "" };
    throw erreur;
  }
}

export async function ecrireBrouillon(recue: DemandeRecue, notesRecues: string): Promise<Pret | Echec> {
  const payload = await exigerConnexion();
  const d = demande.parse(recue);
  const notes = z.string().check(z.maxLength(6000)).parse(notesRecues);
  try {
    const plan = lirePlan(await redigerJson(payload, consignes.systeme, consignes.article(d, notes), "article", SCHEMA_ARTICLE));
    if (!plan) return { erreur: REDIGER.incomplet };
    // L'IA peut inventer une adresse : seules celles des notes de recherche passent.
    const sources = plan.sources.filter((s) => notes.includes(s.adresse));
    const propre = garderLiens({ ...plan, sources, categorie: undefined }, [...Object.keys(PAGES), ...sources.map((s) => s.adresse)]);
    return await ranger(payload, signalerChiffres(propre, [notes, d.sujet, d.question, d.avis].join("\n")), d.categorie, "assiste");
  } catch (erreur) {
    return dire(erreur);
  }
}

export async function mettreEnPage(_: Partial<Echec & Pret>, formulaire: FormData): Promise<Partial<Echec & Pret>> {
  const payload = await exigerConnexion();
  const fichier = formulaire.get("fichier");
  if (fichier instanceof File && fichier.size > 200_000) return { erreur: COLLER.tropGros };
  const texte = String(formulaire.get("texte") ?? "").trim() || (fichier instanceof File ? (await fichier.text()).trim() : "");
  if (!texte) return { erreur: COLLER.vide };
  if (texte.length > 100_000) return { erreur: COLLER.tropGros };
  const plan = /^(```(json)?\s*)?\{/.test(texte) ? lirePlan(texte) : lireTexte(texte);
  if (!plan) return { erreur: COLLER.illisible };
  return ranger(payload, plan, rubrique.parse(formulaire.get("categorie")), z.enum(["ecrit", "assiste"]).parse(formulaire.get("origine")));
}
