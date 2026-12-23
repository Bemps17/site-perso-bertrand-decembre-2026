import type { NextConfig } from "next";
import { enTetes } from "./src/lib/en-tetes";

const config: NextConfig = {
  poweredByHeader: false,
  headers: async () => [
    { source: "/:chemin*", headers: enTetes(process.env.NODE_ENV === "development") },
  ],
};

export default config;
