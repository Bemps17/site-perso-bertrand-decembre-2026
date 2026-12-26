import "server-only";
import type { Payload } from "payload";
import { adresseDepuis } from "@/cms/adresse";

/** Deux articles au même titre : le second prend une adresse libre. */
export async function adresseLibre(payload: Payload, titre: string): Promise<string> {
  const base = adresseDepuis(titre);
  const { docs } = await payload.find({ collection: "articles", where: { slug: { like: base } }, limit: 0, depth: 0, draft: true, select: { slug: true } });
  const prises = new Set(docs.map((d) => d.slug));
  let slug = base;
  for (let n = 2; prises.has(slug); n++) slug = `${base.slice(0, 56)}-${n}`;
  return slug;
}
