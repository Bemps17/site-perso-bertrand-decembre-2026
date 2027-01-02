import path from "node:path";
import { fileURLToPath } from "node:url";
import { postgresAdapter } from "@payloadcms/db-postgres";
import { s3Storage } from "@payloadcms/storage-s3";
import { fr } from "@payloadcms/translations/languages/fr";
import { buildConfig } from "payload";
import sharp from "sharp";
import { MESSAGES } from "../content/admin/acces";
import { noterErreur } from "../lib/erreurs/journal";
import { articles } from "./collections/articles";
import { clients, echanges } from "./collections/clients";
import { comptes } from "./collections/comptes";
import { documents } from "./collections/documents";
import { images } from "./collections/images";
import { realisations } from "./collections/realisations";
import { aPropos } from "./globals/a-propos";
import { facturation } from "./globals/facturation";
import { tarifs } from "./globals/tarifs";
import { textes } from "./globals/textes";
import { SEAU, adresseImage } from "./stockage";

const dossier = path.dirname(fileURLToPath(import.meta.url));
const { S3_ADRESSE, S3_CLE, S3_SECRET } = process.env;
const stockage = S3_ADRESSE && S3_CLE && S3_SECRET ? { S3_ADRESSE, S3_CLE, S3_SECRET } : undefined;

export default buildConfig({
  secret: process.env.PAYLOAD_SECRET ?? "",
  telemetry: false,
  graphQL: { disable: true },
  i18n: {
    fallbackLanguage: "fr",
    supportedLanguages: { fr },
    // Payload parle de « documents » et d'« utilisateurs » : ici, des mots de tous les jours.
    translations: {
      fr: {
        error: { emailOrPasswordIncorrect: MESSAGES.identifiantsFaux, userLocked: MESSAGES.tropDEssais },
        general: {
          createNew: "Ajouter",
          creatingNewLabel: "Nouvelle fiche : {{label}}",
          noResults: "Rien ici pour l’instant.",
          payloadSettings: "Réglages",
          save: "Enregistrer",
          successfullyCreated: "C’est enregistré.",
          successfullyDuplicated: "La copie est prête.",
          updatedSuccessfully: "C’est enregistré.",
        },
        upload: { bulkUpload: "En ajouter plusieurs" },
        fields: { chooseFromExisting: "Choisir dans mes images" },
        version: { publishChanges: "Publier", saveDraft: "Garder en brouillon", published: "En ligne", draft: "Brouillon", changed: "Modifié", versions: "Anciennes versions" },
      },
    },
  },
  collections: [realisations, articles, images, clients, echanges, documents, comptes],
  globals: [textes, aPropos, tarifs, facturation],
  hooks: {
    // Un refus normal (mot de passe faux, champ vide) porte un statut 4xx : seules les pannes sont notées.
    afterError: [
      async ({ error, collection }) => {
        if (((error as { status?: unknown }).status ?? 500) === 500) await noterErreur("administration", collection?.slug ?? "administration", error);
      },
    ],
  },
  sharp,
  typescript: { outputFile: path.join(dossier, "types.ts") },
  // Payload range ses tables dans son propre tiroir : il ne voit ni `rappels`, ni `devis`.
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL ?? "", max: 3, connectionTimeoutMillis: 8000 },
    schemaName: "cms",
    push: false,
    migrationDir: path.join(dossier, "migrations"),
  }),
  upload: { limits: { fileSize: 25_000_000 } },
  plugins: [
    s3Storage({
      enabled: Boolean(stockage),
      alwaysInsertFields: true,
      bucket: SEAU,
      collections: {
        images: { disablePayloadAccessControl: true, generateFileURL: ({ filename, prefix }) => adresseImage(filename, prefix) },
      },
      // La photo va droit au stockage : Vercel refuse les envois de plus de 4,5 Mo.
      clientUploads: true,
      config: {
        endpoint: stockage?.S3_ADRESSE,
        region: "eu-central-1",
        forcePathStyle: true,
        requestChecksumCalculation: "WHEN_REQUIRED",
        credentials: { accessKeyId: stockage?.S3_CLE ?? "", secretAccessKey: stockage?.S3_SECRET ?? "" },
      },
    }),
  ],
  admin: {
    user: comptes.slug,
    theme: "dark",
    dateFormat: "d MMMM yyyy, HH:mm",
    avatar: "default",
    toast: { position: "top-center" },
    meta: {
      titleSuffix: " | Mon site",
      robots: "noindex, nofollow",
      icons: [{ rel: "icon", type: "image/svg+xml", url: "/icon.svg" }],
    },
    importMap: { baseDir: path.resolve(dossier, "../components/admin"), importMapFile: path.resolve(dossier, "../app/(payload)/admin/importMap.js") },
    components: {
      graphics: { Logo: "/marque#Marque", Icon: "/marque#Icone" },
      Nav: "/navigation#Navigation",
      views: {
        login: { Component: "/acces#Connexion" },
        createFirstUser: { Component: "/acces#PremierCompte" },
        securite: { Component: "/acces#Securite", path: "/securite", exact: true, meta: { title: "Sécurité" } },
        dashboard: { Component: "/tableau-de-bord#TableauDeBord" },
        demandes: { Component: "/demandes#Demandes", path: "/demandes", exact: true, meta: { title: "Demandes" } },
        clients: { Component: "/clients/ecran#Clients", path: "/clients", exact: false, meta: { title: "Clients" } },
        visites: { Component: "/visites/ecran#Visites", path: "/visites", exact: false, meta: { title: "Visites" } },
        versions: { Component: "/versions/ecran#Versions", path: "/versions", exact: true, meta: { title: "Versions" } },
        rediger: { Component: "/rediger/ecran#Rediger", path: "/rediger", exact: false, meta: { title: "Nouvel article" } },
        documents: { Component: "/documents/ecran#Documents", path: "/documents", exact: false, meta: { title: "Devis et factures" } },
        besoins: { Component: "/besoins/ecran#Besoins", path: "/besoins", exact: false, meta: { title: "Besoins" } },
      },
    },
  },
});
