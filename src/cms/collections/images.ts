import type { CollectionConfig } from "payload";
import { connecte } from "../acces";
import { ETIQUETTES, apresCollection, apresSuppression } from "../actualiser";

export const images: CollectionConfig = {
  slug: "images",
  labels: { singular: "Image", plural: "Images" },
  // Les images sont celles du site public : tout le monde peut les voir, seul un compte peut y toucher.
  access: { create: connecte, read: () => true, update: connecte, delete: connecte },
  admin: { useAsTitle: "alt", defaultColumns: ["alt"], hideAPIURL: true },
  hooks: {
    afterChange: [apresCollection(ETIQUETTES.realisations)],
    afterDelete: [apresSuppression(ETIQUETTES.realisations)],
  },
  upload: {
    staticDir: "medias",
    // Pas de SVG : ce format peut contenir du code.
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    resizeOptions: { width: 2400, height: 2400, fit: "inside", withoutEnlargement: true },
    formatOptions: { format: "webp", options: { quality: 86 } },
    imageSizes: [{ name: "vignette", width: 480, withoutEnlargement: true, formatOptions: { format: "webp", options: { quality: 78 } } }],
    adminThumbnail: "vignette",
    focalPoint: false,
    crop: true,
  },
  fields: [
    {
      name: "alt",
      label: "Que voit-on sur l’image ?",
      type: "text",
      required: true,
      maxLength: 200,
      admin: {
        description: "Une phrase, lue à voix haute aux personnes aveugles et utilisée par Google.",
        components: { Cell: "/cellules#CelluleImage" },
      },
    },
  ],
};
