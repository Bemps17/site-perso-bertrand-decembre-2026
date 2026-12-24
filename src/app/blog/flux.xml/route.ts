import { blog } from "@/content/articles";
import { lireBillets } from "@/content/articles/lire";
import { site } from "@/content/site";
import { ADRESSE } from "@/lib/seo";

export const dynamic = "force-static";

const xml = (texte: string): string => texte.replace(/[<>&"']/g, (c) => `&#${c.charCodeAt(0)};`);

/** Pour suivre le blog dans un lecteur de flux. */
export async function GET() {
  const elements = (await lireBillets()).map((b) => {
    const adresse = xml(b.format === "article" ? `${ADRESSE}/blog/${b.slug}` : b.adresse);
    return `<item><title>${xml(b.titre)}</title><link>${adresse}</link><guid>${adresse}</guid><pubDate>${new Date(b.publieLe).toUTCString()}</pubDate><description>${xml(b.chapo)}</description></item>`;
  });
  const flux = `<?xml version="1.0" encoding="UTF-8"?><rss version="2.0"><channel><title>${xml(`${blog.titre}, ${site.nom}`)}</title><link>${ADRESSE}/blog</link><description>${xml(blog.texte)}</description><language>fr</language>${elements.join("")}</channel></rss>`;
  return new Response(flux, { headers: { "Content-Type": "application/rss+xml; charset=utf-8" } });
}
