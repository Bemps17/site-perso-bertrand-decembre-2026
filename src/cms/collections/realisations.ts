import type { CollectionConfig } from "payload";
import type { Realisation } from "@/content/realisations";
import { connecte } from "../acces";
import { ETIQUETTES, apresCollection, apresSuppression } from "../actualiser";
import { adresseDepuis, adresseWebOuPage } from "../adresse";

const TYPES: Record<Realisation["type"], string> = { site: "Un site", outil: "Une appli", identite: "Une identité visuelle" };
const FORMATS: readonly Realisation["formats"][number][] = ["Site web", "Appli à installer", "Appli Android", "Identité visuelle"];

export const realisations: CollectionConfig = {
  slug: "realisations",
  labels: { singular: "Réalisation", plural: "Réalisations" },
  access: { create: connecte, read: connecte, update: connecte, delete: connecte },
  orderable: true,
  defaultSort: "_order",
  admin: {
    useAsTitle: "nom",
    defaultColumns: ["nom"],
    listSearchableFields: ["nom", "resume"],
    hideAPIURL: true,
    description: "Les projets montrés sur le site. Pour changer l’ordre, faites glisser une ligne par sa poignée.",
    preview: (doc) => (typeof doc.slug === "string" ? `/apercu?page=/realisations/${doc.slug}` : null),
  },
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [apresCollection(ETIQUETTES.realisations)],
    afterDelete: [apresSuppression(ETIQUETTES.realisations)],
  },
  fields: [
    {
      type: "tabs",
      tabs: [
        {
          label: "Présentation",
          fields: [
            {
              name: "nom",
              label: "Nom du projet",
              type: "text",
              required: true,
              maxLength: 60,
              admin: { components: { Cell: "/cellules#CelluleRealisation" } },
            },
            {
              name: "resume",
              label: "En une phrase",
              type: "text",
              required: true,
              maxLength: 90,
              admin: { description: "Affichée sur l’accueil. Neuf mots, c’est bien.", placeholder: "Pointer ses heures d’un seul bouton." },
            },
            { name: "pourQui", label: "Pour qui ?", type: "textarea", required: true, maxLength: 240 },
            { name: "probleme", label: "Le besoin", type: "textarea", required: true, maxLength: 240 },
            { name: "reponse", label: "Ce que ça fait", type: "textarea", required: true, maxLength: 320 },
          ],
        },
        {
          label: "Images",
          fields: [
            {
              name: "captures",
              label: "Captures d’écran",
              type: "upload",
              relationTo: "images",
              hasMany: true,
              required: true,
              minRows: 2,
              maxRows: 30,
              admin: {
                description:
                  "Les deux premières passent en grand : d’abord l’ordinateur, puis le téléphone. Deux téléphones marchent aussi, ou une photo puis une affiche. Les suivantes vont dans la galerie.",
              },
            },
          ],
        },
        {
          label: "Réglages",
          fields: [
            {
              name: "vedette",
              label: "Montrer sur l’accueil",
              type: "checkbox",
              defaultValue: false,
              admin: { description: "Sept au plus, pour que l’accueil reste court. Les autres sont sur la page des réalisations." },
            },
            {
              name: "type",
              label: "C’est…",
              type: "radio",
              required: true,
              defaultValue: "site",
              options: Object.entries(TYPES).map(([value, label]) => ({ value, label })),
            },
            {
              name: "formats",
              label: "Format",
              type: "select",
              hasMany: true,
              required: true,
              options: FORMATS.map((f) => ({ label: f, value: f })),
            },
            {
              name: "cadre",
              label: "Dans quel cadre ?",
              type: "text",
              required: true,
              defaultValue: "Projet personnel",
              maxLength: 90,
              admin: { description: "Toujours dit au visiteur : projet personnel, projet client ou modèle de démonstration." },
            },
            {
              name: "lien",
              label: "Adresse pour l’essayer",
              type: "text",
              admin: { placeholder: "https://…", description: "Facultatif. Une page de ce site s’écrit « /charte »." },
              validate: adresseWebOuPage,
            },
            {
              name: "slug",
              label: "Adresse de la page",
              type: "text",
              unique: true,
              index: true,
              admin: { description: "Remplie toute seule d’après le nom. La changer casse les liens déjà partagés." },
              hooks: {
                beforeValidate: [
                  ({ value, data }) => adresseDepuis(typeof value === "string" && value ? value : String(data?.nom ?? "")) || undefined,
                ],
              },
            },
          ],
        },
      ],
    },
  ],
};
