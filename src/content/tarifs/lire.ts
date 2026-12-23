import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { tarifs, type Tarif, type Tarifs } from ".";

/** « 750 € » : le prix et son symbole restent sur la même ligne, même tapés avec une espace ordinaire. */
const insecable = (prix: string) => prix.replace(/(\d) (?=\d{3})/g, "$1\u202f").replace(/ €/g, "\u00a0€");

const ranger = (liste: readonly Tarif[] | null | undefined): Tarif[] => (liste ?? []).map(({ nom, prix, pour }) => ({ nom, prix: insecable(prix), pour }));

export const lireTarifs = lire<Tarifs>(ETIQUETTES.tarifs, tarifs, async (payload) => {
  const { liste, options, resumeOptions, aPart, tva } = await payload.findGlobal({ slug: "tarifs", depth: 0 });
  return { ...tarifs, liste: ranger(liste), options: ranger(options), resumeOptions: insecable(resumeOptions), aPart: insecable(aPart), tva };
});
