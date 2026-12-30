import { withPayload } from "@payloadcms/next/withPayload";
import type { NextConfig } from "next";
import { enTetes, enTetesPrives } from "./src/lib/en-tetes";

const developpement = process.env.NODE_ENV === "development";
// Images envoyées depuis l'administration : voir src/cms/stockage.ts.
const stockage = process.env.S3_ADRESSE;

const config: NextConfig = {
  images: {
    localPatterns: [{ pathname: "/media/**" }, { pathname: "/api/images/file/**" }],
    remotePatterns: stockage ? [new URL(`${stockage}/images/**`)] : [],
  },
  // PDFKit lit ses polices à côté de son code : il ne doit pas être regroupé avec le nôtre.
  serverExternalPackages: ["pdfkit"],
  poweredByHeader: false,
  devIndicators: false,
  // La mesure passe par l'adresse du site : même règle de sécurité, et moins de blocages.
  skipTrailingSlashRedirect: true,
  rewrites: async () => [{ source: "/ingest/:chemin*", destination: "https://eu.i.posthog.com/:chemin*" }],
  // Page retirée le 25 décembre 2026. Provisoire : elle peut revenir un jour avec de vraies photos.
  redirects: async () => [{ source: "/creation-site-internet-la-rochelle", destination: "/a-propos", permanent: false }],
  headers: async () => [
    { source: "/:chemin*", headers: enTetes(developpement) },
    // L'ébauche de /essayer vit dans un cadre isolé, sans adresse : le navigateur demande cet accord pour ses polices.
    { source: "/exemples/:chemin*", headers: [{ key: "Access-Control-Allow-Origin", value: "*" }] },
    { source: "/admin/:chemin*", headers: enTetesPrives(developpement, stockage) },
    { source: "/espace/:chemin*", headers: enTetesPrives(developpement, stockage) },
  ],
};

export default withPayload(config);
