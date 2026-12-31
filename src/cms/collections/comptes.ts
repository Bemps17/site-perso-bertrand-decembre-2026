import { APIError, type CollectionConfig } from "payload";
import { MESSAGES } from "../../content/admin/acces";
import { connecte } from "../acces";
import { DUREE_CONFIANCE, reglagesAppareils, reglerDuree } from "../appareils";
import { BLOCAGE_MINUTES, ESSAIS, champsDouble, controlerCode, controlerMotDePasse, exigerCode, reglagesDouble } from "../double-authentification";

export const comptes: CollectionConfig = {
  slug: "comptes",
  labels: { singular: "Compte", plural: "Comptes" },
  auth: {
    // La durée d'un appareil de confiance. `reglerDuree` la ramène à douze heures sur les autres.
    tokenExpiration: DUREE_CONFIANCE,
    maxLoginAttempts: ESSAIS,
    lockTime: BLOCAGE_MINUTES * 60 * 1000,
    cookies: { sameSite: "Lax", secure: process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL) },
  },
  access: { create: connecte, read: connecte, update: connecte, delete: connecte, admin: ({ req }) => Boolean(req.user) },
  admin: { useAsTitle: "nom", defaultColumns: ["nom", "email"], hideAPIURL: true },
  fields: [{ name: "nom", label: "Votre prénom", type: "text", required: true, maxLength: 60 }, ...champsDouble],
  // Un par un : supprimés ensemble, les comptes ne verraient pas qu'ils sont les derniers.
  disableBulkDelete: true,
  hooks: {
    beforeDelete: [
      // Sans aucun compte, l'administration proposerait au premier venu de créer le sien.
      async ({ req }) => {
        const { totalDocs } = await req.payload.count({ collection: "comptes", req });
        if (totalDocs <= 1) throw new APIError(MESSAGES.dernierCompte, 409, null, true);
      },
    ],
    beforeOperation: [controlerMotDePasse, controlerCode],
    beforeLogin: [exigerCode],
    afterOperation: [reglerDuree],
  },
  endpoints: [...reglagesDouble, ...reglagesAppareils],
};
