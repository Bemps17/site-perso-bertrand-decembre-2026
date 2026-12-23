import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { enTetes, enTetesAdmin } from "./src/lib/en-tetes";

const developpement = process.env.NODE_ENV === "development";
// Images envoyées depuis l'administration : voir src/cms/stockage.ts.
const stockage = process.env.S3_ADRESSE;

const config: NextConfig = {
  images: {
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/api/images/file/**" }],
    remotePatterns: stockage ? [new URL(`${stockage}/images/**`)] : [],
  },
  poweredByHeader: false,
  devIndicators: false,
  // Compteur d'images par seconde sur les aperçus Vercel seulement (voir src/scene/scene.tsx).
  env: { COMPTEUR: process.env.VERCEL_ENV === "preview" ? "oui" : "non" },
  // La mesure passe par l'adresse du site : même règle de sécurité, et moins de blocages.
  skipTrailingSlashRedirect: true,
  rewrites: async () => [{ source: "/ingest/:chemin*", destination: "https://eu.i.posthog.com/:chemin*" }],
  headers: async () => [
    { source: "/:chemin*", headers: enTetes(developpement) },
    { source: "/admin/:chemin*", headers: enTetesAdmin(developpement, stockage) },
  ],
};

export default withPayload(config);
