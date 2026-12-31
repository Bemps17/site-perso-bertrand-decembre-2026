import type { CollectionConfig } from "payload";
import { connecte } from "../acces";
import { adresseWeb } from "../adresse";
import { ETIQUETTES, apresCollection, apresSuppression } from "../actualiser";
import { vignetteAdmin } from "../stockage";

export const images: CollectionConfig = {
  slug: "images",
  labels: { singular: "Image", plural: "Images" },
  // Une image se voit à son adresse, mais la liste reste réservée : elle montrerait aussi les photos pas encore publiées.
  access: { create: connecte, read: ({ req, isReadingStaticFile }) => Boolean(req.user) || isReadingStaticFile === true, update: connecte, delete: connecte },
  admin: { useAsTitle: "alt", defaultColumns: ["alt"], hideAPIURL: true },
  hooks: {
    afterChange: [apresCollection(ETIQUETTES.realisations, ETIQUETTES.articles, ETIQUETTES.avis)],
    afterDelete: [apresSuppression(ETIQUETTES.realisations, ETIQUETTES.articles, ETIQUETTES.avis)],
  },
  upload: {
    staticDir: "medias",
    // Pas de SVG : ce format peut contenir du code.
    mimeTypes: ["image/jpeg", "image/png", "image/webp", "image/avif"],
    resizeOptions: { width: 2400, height: 2400, fit: "inside", withoutEnlargement: true },
    formatOptions: { format: "webp", options: { quality: 86 } },
    imageSizes: [
      { name: "vignette", width: 480, withoutEnlargement: true, formatOptions: { format: "webp", options: { quality: 78 } } },
      // Aperçu d’un article partagé sur WhatsApp, Facebook ou LinkedIn.
      { name: "partage", width: 1200, height: 630, formatOptions: { format: "jpeg", options: { quality: 80 } } },
    ],
    adminThumbnail: vignetteAdmin,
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
    {
      name: "credit",
      label: "Auteur de la photo",
      type: "text",
      maxLength: 160,
      admin: { description: "Si la photo n’est pas de vous : l’auteur, puis la licence. Affiché sous l’image dans un article." },
    },
    { name: "creditLien", label: "Page d’origine de la photo", type: "text", admin: { placeholder: "https://…" }, validate: adresseWeb },
  ],
};
