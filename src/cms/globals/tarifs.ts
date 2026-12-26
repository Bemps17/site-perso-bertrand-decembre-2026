import type { Field, GlobalConfig } from "payload";
import { tarifs as depart, type TypeOffre } from "@/content/tarifs";
import { connecte } from "../acces";
import { ETIQUETTES, apresGlobal } from "../actualiser";

const POUR: Record<TypeOffre, string> = { site: "Sites web", appli: "Applis", identite: "Identité visuelle", aide: "Aide à l’IA et aux outils" };

const prix = (name: "liste" | "options", label: string, description: string): Field => ({
  name,
  label,
  labels: { singular: "Prix", plural: "Prix" },
  type: "array",
  defaultValue: () => depart[name].map((t) => ({ ...t })),
  admin: { description, initCollapsed: true, components: { RowLabel: "/titre-de-ligne#TitreDeLigne" } },
  fields: [
    { name: "nom", label: "Prestation", type: "text", required: true, maxLength: 60 },
    { name: "prix", label: "Prix affiché", type: "text", required: true, maxLength: 24, admin: { placeholder: "dès 750 €" } },
    {
      name: "pour",
      label: "Montré sur la page",
      type: "radio",
      required: true,
      defaultValue: "site",
      options: Object.entries(POUR).map(([value, texte]) => ({ value, label: texte })),
    },
  ],
});

export const tarifs: GlobalConfig = {
  slug: "tarifs",
  label: "Tarifs",
  access: { read: connecte, update: connecte },
  admin: { hideAPIURL: true, description: "Le visiteur les voit après avoir touché « Voir mes tarifs ».", preview: () => "/apercu?page=/sites-web" },
  versions: { max: 20, drafts: true },
  hooks: { afterChange: [apresGlobal(ETIQUETTES.tarifs)] },
  fields: [
    {
      type: "tabs",
      tabs: [
        { label: "Prix", fields: [prix("liste", "Prix de départ", "Montrés sur l’accueil et sur la page concernée. Les applis s’affichent « sur devis », quel que soit le prix noté ici.")] },
        {
          label: "Options",
          fields: [
            prix("options", "Options d’un site", "Montrées seulement sur la page des sites web."),
            { name: "resumeOptions", label: "Résumé, sur l’accueil", type: "textarea", required: true, maxLength: 200, defaultValue: () => depart.resumeOptions },
          ],
        },
        {
          label: "Mentions",
          fields: [
            { name: "aPart", label: "Ce qui se paie à part", type: "textarea", required: true, maxLength: 260, defaultValue: () => depart.aPart },
            { name: "tva", label: "Mention de TVA", type: "text", required: true, maxLength: 120, defaultValue: () => depart.tva },
          ],
        },
      ],
    },
  ],
};
