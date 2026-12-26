import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { APPLI, tarifs, type Tarif, type Tarifs } from ".";

/** « 750 € » : le prix et son symbole restent sur la même ligne, même tapés avec une espace ordinaire. */
const insecable = (prix: string) => prix.replace(/(\d) (?=\d{3})/g, "$1\u202f").replace(/ €/g, "\u00a0€");

const ranger = (liste: readonly Tarif[] | null | undefined): Tarif[] => (liste ?? []).map(({ nom, prix, pour }) => ({ nom, prix: insecable(prix), pour }));

/** Les prix d’applis notés dans l’administration ne sont pas publiés : une seule ligne, « sur devis », à leur place. */
const sansPrixAppli = (liste: readonly Tarif[]): Tarif[] => {
  const rang = liste.findIndex((t) => t.pour === "appli");
  return liste.flatMap((t, i) => (t.pour !== "appli" ? [t] : i === rang ? [APPLI] : []));
};

export const lireTarifs = lire<Tarifs>(ETIQUETTES.tarifs, tarifs, async (payload, brouillon) => {
  const { liste, options, resumeOptions, aPart, tva } = await payload.findGlobal({ slug: "tarifs", depth: 0, draft: brouillon });
  return { ...tarifs, liste: sansPrixAppli(ranger(liste)), options: ranger(options), resumeOptions: insecable(resumeOptions), aPart: insecable(aPart), tva };
});
