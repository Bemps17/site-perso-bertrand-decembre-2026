import "server-only";
import { unstable_cache } from "next/cache";
import { draftMode } from "next/headers";
import type { Payload } from "payload";

const COMPILATION = process.env.NEXT_PHASE === "phase-production-build";

async function ouvrir(): Promise<Payload> {
  // Chargé seulement s'il y a une base : le site se construit et marche aussi sans elle.
  const [{ getPayload }, { default: config }] = await Promise.all([import("payload"), import("@payload-config")]);
  return getPayload({ config });
}

/**
 * Lit un contenu dans Payload, gardé en mémoire jusqu'au prochain enregistrement dans l'administration.
 * Sans base, ou tant qu'il n'y a rien dedans, le site montre `secours` : le contenu de `src/content`.
 * Un aperçu garde sa propre copie : il montre des articles à relire, la production jamais.
 * En ligne, une panne de la base remonte : Next.js garde alors la dernière bonne version de la page.
 */
export function lire<T>(etiquette: string, secours: T, charger: (payload: Payload, brouillon: boolean) => Promise<T | null>) {
  const publie = unstable_cache(async () => charger(await ouvrir(), false), ["cms", etiquette, process.env.VERCEL_ENV ?? "", process.env.VERCEL_DEPLOYMENT_ID ?? ""], { tags: [etiquette] });
  return async (): Promise<T> => {
    if (!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET) return secours;
    if (!COMPILATION && (await draftMode()).isEnabled) return (await charger(await ouvrir(), true)) ?? secours;
    try {
      return (await publie()) ?? secours;
    } catch (erreur) {
      if (!COMPILATION) throw erreur;
      console.warn(`Contenu « ${etiquette} » non lu dans la base, version du dépôt utilisée.`);
      return secours;
    }
  };
}
