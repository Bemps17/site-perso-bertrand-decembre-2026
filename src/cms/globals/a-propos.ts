import type { GlobalConfig } from "payload";
import { aPropos as depart } from "@/content/a-propos";
import { connecte } from "../acces";
import { ETIQUETTES, apresGlobal } from "../actualiser";
import { ligne, paragraphe } from "../champs";

export const aPropos: GlobalConfig = {
  slug: "a-propos",
  label: "À propos",
  access: { read: connecte, update: connecte },
  admin: { hideAPIURL: true, description: "Votre présentation et votre parcours.", preview: () => "/apercu?page=/a-propos" },
  versions: { max: 20, drafts: true },
  hooks: { afterChange: [apresGlobal(ETIQUETTES.aPropos)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Présentation",
          fields: [
            paragraphe("intro", "Ce que vous faites", depart.intro, 160),
            paragraphe("suite", "D’où vous venez", depart.suite, 300),
            paragraphe("outils", "Vos outils", depart.outils.texte, 300),
          ],
        },
        {
          label: "Parcours",
          fields: [
            {
              name: "etapes",
              label: "Étapes, de la plus récente à la plus ancienne",
              labels: { singular: "Étape", plural: "Étapes" },
              type: "array",
              maxRows: 15,
              defaultValue: () => depart.parcours.etapes.map((e) => ({ ...e })),
              admin: { initCollapsed: true, components: { RowLabel: "/titre-de-ligne#TitreDeLigne" } },
              fields: [ligne("dates", "Dates", "", 40), ligne("titre", "Titre", "", 80), paragraphe("texte", "En une phrase", "", 220)],
            },
          ],
        },
      ],
    },
  ],
};
