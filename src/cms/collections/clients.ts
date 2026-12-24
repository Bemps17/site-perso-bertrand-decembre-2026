import type { CollectionConfig, Field } from "payload";
import { ECHANGE, ETAPE, METIER, ORIGINE } from "../../content/admin/clients";
import { connecte } from "../acces";
import { ETIQUETTES, apresSuppression } from "../actualiser";
import { retirerLogo } from "../../lib/avis/avis";

const choix = (mots: Record<string, string>) => Object.entries(mots).map(([value, label]) => ({ value, label }));
const texte = (name: string, label: string, maxLength: number): Field => ({ name, label, type: "text", maxLength });
const access = { create: connecte, read: connecte, update: connecte, delete: connecte };

/**
 * L'espace « Clients » a ses propres écrans (src/components/admin/clients).
 * Payload ne fait ici que garder les données et vérifier l'accès : ses écrans d'origine sont cachés.
 */
export const clients: CollectionConfig = {
  slug: "clients",
  labels: { singular: "Client", plural: "Clients" },
  access,
  admin: { hidden: true, useAsTitle: "nom" },
  hooks: {
    // Son avis et son logo quittent le site avec sa fiche.
    afterDelete: [apresSuppression(ETIQUETTES.avis)],
    beforeDelete: [
      async ({ id, req }) => {
        // Les devis partent avec la fiche. Une facture, elle, bloque tout : la base refuse de la supprimer.
        await req.payload.delete({ collection: "documents", where: { client: { equals: id } }, req });
        await req.payload.delete({ collection: "echanges", where: { client: { equals: id } }, req });
        await retirerLogo(req.payload, Number(id));
      },
    ],
  },
  fields: [
    { name: "nom", label: "Entreprise ou nom", type: "text", required: true, maxLength: 160 },
    texte("interlocuteur", "Personne à qui parler", 120),
    { name: "telephone", label: "Téléphone", type: "text", maxLength: 20, index: true },
    { name: "email", label: "E-mail", type: "text", maxLength: 200, index: true },
    texte("site", "Site actuel", 300),
    texte("adresse", "Adresse", 200),
    texte("codePostal", "Code postal", 5),
    texte("ville", "Ville", 100),
    { name: "siret", label: "SIRET", type: "text", maxLength: 14, unique: true, index: true },
    texte("naf", "Code d’activité", 10),
    { name: "metier", label: "Métier", type: "select", options: choix(METIER) },
    { name: "notes", label: "À savoir", type: "textarea", maxLength: 5000 },
    { name: "etape", label: "Étape", type: "select", required: true, defaultValue: "a-contacter", options: choix(ETAPE), index: true },
    texte("action", "À faire ensuite", 200),
    { name: "actionLe", label: "Quand", type: "date", index: true },
    { name: "origine", label: "Origine", type: "select", required: true, defaultValue: "saisie", options: choix(ORIGINE) },
    texte("origineDetail", "Détail de l’origine", 300),
    { name: "dernierEchange", label: "Dernier échange", type: "date", required: true, index: true, defaultValue: () => new Date().toISOString() },
    { name: "nePlusContacter", label: "Ne plus contacter depuis", type: "date" },
  ],
};

export const echanges: CollectionConfig = {
  slug: "echanges",
  labels: { singular: "Échange", plural: "Échanges" },
  access,
  admin: { hidden: true },
  fields: [
    { name: "client", type: "relationship", relationTo: "clients", required: true, index: true },
    { name: "sorte", type: "select", required: true, options: choix(ECHANGE) },
    { name: "texte", type: "textarea", maxLength: 5000 },
    { name: "le", type: "date", required: true, defaultValue: () => new Date().toISOString() },
    // « devis-12 » : la demande du site qui a donné cet échange. Unique : une demande ne crée jamais deux fiches.
    { name: "demande", type: "text", unique: true, index: true },
  ],
};
