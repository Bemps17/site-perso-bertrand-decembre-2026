import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { aPropos } from ".";

export type APropos = Pick<Record<keyof typeof aPropos, string>, "intro" | "suite"> & {
  parcours: { titre: string; etapes: readonly { dates: string; titre: string; texte: string }[] };
  outils: { titre: string; texte: string };
};

/** Ce que Bertrand modifie dans l'administration : sa présentation, son parcours et ses outils. */
export const lireAPropos = lire<APropos>(ETIQUETTES.aPropos, aPropos, async (payload, brouillon) => {
  const { intro, suite, etapes, outils } = await payload.findGlobal({ slug: "a-propos", depth: 0, draft: brouillon });
  return {
    intro,
    suite,
    parcours: { titre: aPropos.parcours.titre, etapes: (etapes ?? []).map(({ dates, titre, texte }) => ({ dates, titre, texte })) },
    outils: { titre: aPropos.outils.titre, texte: outils },
  };
});
