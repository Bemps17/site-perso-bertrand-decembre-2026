import type { Field, GlobalConfig } from "payload";
import { bertrand, fin, premierEcran, questions } from "@/content/accueil";
import { connecte } from "../acces";
import { ETIQUETTES, apresGlobal } from "../actualiser";

const ligne = (name: string, label: string, defaultValue: string, maxLength: number): Field => ({
  name,
  label,
  type: "text",
  required: true,
  // Une fonction : le texte ne s'inscrit pas dans la structure de la base.
  defaultValue: () => defaultValue,
  maxLength,
});

const paragraphe = (name: string, label: string, defaultValue: string, maxLength: number): Field => ({
  name,
  label,
  type: "textarea",
  required: true,
  // Une fonction : le texte ne s'inscrit pas dans la structure de la base.
  defaultValue: () => defaultValue,
  maxLength,
});

/** Tant que rien n'est enregistré ici, le site montre les textes de `src/content`. */
export const textes: GlobalConfig = {
  slug: "textes",
  label: "Textes",
  access: { read: connecte, update: connecte },
  admin: { hideAPIURL: true, description: "Les textes de la page d’accueil.", preview: () => "/" },
  versions: { max: 20 },
  hooks: { afterChange: [apresGlobal(ETIQUETTES.textes)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          name: "premierEcran",
          label: "Arrivée",
          description: "Ce que le visiteur lit en premier.",
          fields: [ligne("titre", "Phrase d’accroche", premierEcran.titre, 80), paragraphe("texte", "Texte dessous", premierEcran.texte, 220)],
        },
        {
          name: "bertrand",
          label: "Moi",
          fields: [ligne("titre", "Titre", bertrand.titre, 80), paragraphe("texte", "Présentation", bertrand.texte, 600)],
        },
        {
          name: "questions",
          label: "Questions",
          fields: [
            ligne("titre", "Titre", questions.titre, 80),
            {
              name: "liste",
              label: "Questions et réponses",
              labels: { singular: "Question", plural: "Questions" },
              type: "array",
              maxRows: 10,
              defaultValue: () => questions.liste.map((q) => ({ ...q })),
              admin: { initCollapsed: true, components: { RowLabel: "/titre-de-ligne#TitreDeLigne" } },
              fields: [ligne("question", "Question", "", 120), paragraphe("reponse", "Réponse", "", 500)],
            },
          ],
        },
        {
          name: "fin",
          label: "Bas de page",
          fields: [ligne("titre", "Titre", fin.titre, 80), paragraphe("texte", "Texte", fin.texte, 200)],
        },
      ],
    },
  ],
};
