import type { CollectionConfig } from "payload";
import { connecte } from "../acces";
import { BLOCAGE_MINUTES, ESSAIS, champsDouble, controlerCode, controlerMotDePasse, exigerCode, reglagesDouble } from "../double-authentification";

const JOUR = 24 * 60 * 60;

export const comptes: CollectionConfig = {
  slug: "comptes",
  labels: { singular: "Compte", plural: "Comptes" },
  auth: {
    // Une semaine : se reconnecter chaque jour depuis un téléphone décourage.
    tokenExpiration: 7 * JOUR,
    maxLoginAttempts: ESSAIS,
    lockTime: BLOCAGE_MINUTES * 60 * 1000,
    cookies: { sameSite: "Lax", secure: process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL) },
  },
  access: { create: connecte, read: connecte, update: connecte, delete: connecte, admin: ({ req }) => Boolean(req.user) },
  admin: { useAsTitle: "nom", defaultColumns: ["nom", "email"], hideAPIURL: true },
  fields: [{ name: "nom", label: "Votre prénom", type: "text", required: true, maxLength: 60 }, ...champsDouble],
  hooks: { beforeOperation: [controlerMotDePasse, controlerCode], beforeLogin: [exigerCode] },
  endpoints: reglagesDouble,
};
