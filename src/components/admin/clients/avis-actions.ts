"use server";

import { revalidatePath } from "next/cache";
import * as z from "zod/mini";
import { ETIQUETTES, actualiser } from "@/cms/actualiser";
import { exigerConnexion } from "@/cms/session";
import { ADMIN_AVIS, CONFIANCE } from "@/content/avis";
import { annulerDemande, choisirFond, demander, lireAvisDuClient, mettreEnAvant, poserLogo, publier, refuser, repondreALAvis, retirerLogo } from "@/lib/avis/avis";
import { FONDS, MOTIFS, REPONSE_MAX, estUnLogo } from "@/lib/avis/regles";
import { lireContenu } from "@/lib/espace/depot";
import { trouverFichier } from "@/lib/espace/echanges";

const numero = z.int().check(z.positive(), z.maximum(2_147_483_647));
const rafraichir = () => {
  actualiser(ETIQUETTES.avis);
  revalidatePath("/admin", "layout");
};

export async function demanderAvis(client: number, formulaire: FormData) {
  const payload = await exigerConnexion();
  const lu = z.safeParse(z.object({ travail: z.string().check(z.trim(), z.minLength(1), z.maxLength(120)), termineLe: z.iso.date() }), Object.fromEntries(formulaire));
  if (lu.success) await demander(payload, numero.parse(client), lu.data.travail, lu.data.termineLe);
  rafraichir();
}

export async function annulerLaDemande(client: number) {
  await annulerDemande(await exigerConnexion(), numero.parse(client));
  rafraichir();
}

export type EtatDecision = { perime?: boolean };

/** `version` est l'empreinte du texte affiché : si le client l'a changé entre-temps, rien ne part. */
export async function publierAvis(client: number, version: string): Promise<EtatDecision> {
  const fait = await publier(await exigerConnexion(), numero.parse(client), z.string().parse(version));
  rafraichir();
  return { perime: !fait };
}

export async function refuserAvis(client: number, version: string, formulaire: FormData) {
  const payload = await exigerConnexion();
  await refuser(payload, numero.parse(client), z.string().parse(version), z.enum(MOTIFS).parse(formulaire.get("motif")));
  rafraichir();
}

export async function montrerSurAccueil(client: number, oui: boolean) {
  await mettreEnAvant(await exigerConnexion(), numero.parse(client), z.boolean().parse(oui));
  rafraichir();
}

export async function repondreAvis(client: number, formulaire: FormData) {
  const payload = await exigerConnexion();
  const reponse = z.string().check(z.trim(), z.maxLength(REPONSE_MAX)).parse(String(formulaire.get("reponse") ?? "").replace(/\r\n/g, "\n"));
  await repondreALAvis(payload, numero.parse(client), reponse || null);
  rafraichir();
}

export type EtatLogo = { erreur?: string };

/** Copie un fichier privé du client dans les images publiques du site. Seulement avec son accord. */
export async function montrerLogo(client: number, _: EtatLogo, formulaire: FormData): Promise<EtatLogo> {
  const payload = await exigerConnexion();
  const id = numero.parse(client);
  const fond = z.enum(FONDS).parse(formulaire.get("fond"));
  const choix = formulaire.get("fichier");
  const avis = await lireAvisDuClient(payload, id);
  if (!avis?.logoAccordLe || !avis.logoNom) return {};
  await choisirFond(payload, id, fond);
  if (choix) {
    const fichier = await trouverFichier(payload, numero.parse(Number(choix)), id);
    if (!fichier || !estUnLogo(fichier.nom)) return { erreur: ADMIN_AVIS.logo.echec };
    try {
      const data = await lireContenu(fichier.cle);
      const image = await payload.create({ collection: "images", data: { alt: CONFIANCE.logo(avis.logoNom).slice(0, 200) }, file: { data, mimetype: fichier.type, name: fichier.nom, size: data.length } });
      // L'accord a pu être retiré pendant la copie.
      if (!(await poserLogo(payload, id, image.id))) await payload.delete({ collection: "images", id: image.id });
    } catch {
      console.error("logo_illisible");
      return { erreur: ADMIN_AVIS.logo.echec };
    }
  }
  rafraichir();
  return {};
}

export async function cacherLogo(client: number) {
  await retirerLogo(await exigerConnexion(), numero.parse(client));
  rafraichir();
}
