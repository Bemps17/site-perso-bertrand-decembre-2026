import type { CollectionConfig } from "payload";
import { MOYEN, SORTE } from "../../content/admin/documents";
import { ETATS, PARTS } from "../../lib/documents/regles";
import { connecte } from "../acces";

const choix = (mots: Record<string, string>) => Object.entries(mots).map(([value, label]) => ({ value, label }));
const personne = () => false;

/**
 * Devis, factures et avoirs. Les écrans sont dans src/components/admin/documents.
 * L'API de Payload ne peut pas y écrire : tout passe par src/lib/documents/documents.ts,
 * et la base refuse elle-même qu'un document numéroté change (voir la migration).
 */
export const documents: CollectionConfig = {
  slug: "documents",
  labels: { singular: "Document", plural: "Documents" },
  access: { create: personne, read: connecte, update: personne, delete: personne },
  admin: { hidden: true },
  fields: [
    { name: "client", type: "relationship", relationTo: "clients", required: true, index: true },
    { name: "sorte", type: "select", required: true, options: choix(SORTE) },
    { name: "part", type: "select", required: true, defaultValue: "tout", options: [...PARTS] },
    { name: "etat", type: "select", required: true, defaultValue: "brouillon", options: [...ETATS], index: true },
    { name: "numero", type: "text", unique: true, index: true },
    // Facture : son devis. Avoir : sa facture. Devis : la version qu'il remplace.
    { name: "source", type: "relationship", relationTo: "documents", index: true },
    { name: "contenu", type: "json", required: true },
    { name: "fige", type: "json" },
    { name: "net", type: "number" },
    { name: "empreinte", type: "text" },
    { name: "emisLe", type: "date" },
    { name: "limiteLe", type: "date" },
    { name: "reponduLe", type: "date" },
    { name: "payeLe", type: "date" },
    { name: "moyen", type: "select", options: choix(MOYEN) },
  ],
};
