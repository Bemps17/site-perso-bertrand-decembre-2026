import type { NextConfig } from "next";
import { enTetes } from "./src/lib/en-tetes";

const config: NextConfig = {
  poweredByHeader: false,
  // Compteur d'images par seconde sur les aperçus Vercel seulement (voir src/scene/scene.tsx).
  env: { COMPTEUR: process.env.VERCEL_ENV === "preview" ? "oui" : "non" },
  headers: async () => [
    { source: "/:chemin*", headers: enTetes(process.env.NODE_ENV === "development") },
  ],
};

export default config;
