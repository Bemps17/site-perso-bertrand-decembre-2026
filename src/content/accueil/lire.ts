import "server-only";
import { ETIQUETTES } from "@/cms/actualiser";
import { lire } from "@/cms/lire";
import { bertrand, fin, premierEcran, questions } from ".";

export type Textes = {
  premierEcran: Record<keyof typeof premierEcran, string>;
  bertrand: { titre: string; texte: string };
  questions: { titre: string; liste: readonly { question: string; reponse: string }[] };
  fin: Record<keyof typeof fin, string>;
};

/** Les textes que Bertrand modifie dans l'administration. Les autres restent dans `src/content`. */
export const lireTextes = lire<Textes>(ETIQUETTES.textes, { premierEcran, bertrand, questions, fin }, async (payload, brouillon) => {
  const t = await payload.findGlobal({ slug: "textes", depth: 0, draft: brouillon });
  return {
    // Le nom ne se change pas ici : il sert aussi au logo, à Google et aux mentions légales.
    premierEcran: { nom: premierEcran.nom, metier: t.premierEcran.metier, suite: t.premierEcran.suite },
    bertrand: t.bertrand,
    questions: { titre: t.questions.titre, liste: (t.questions.liste ?? []).map(({ question, reponse }) => ({ question, reponse })) },
    fin: t.fin,
  };
});
