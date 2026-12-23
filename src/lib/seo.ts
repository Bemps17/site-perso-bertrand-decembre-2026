import type { Metadata } from "next";
import { site } from "@/content/site";

/** Adresse du site. `ADRESSE_SITE` sera le vrai domaine au lancement. */
export const ADRESSE =
  process.env.ADRESSE_SITE ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

type Page = { titre: string; description: string; chemin: string };

/** Titre, description, adresse de référence et aperçu de partage d'une page. */
export function metadonnees({ titre, description, chemin }: Page): Metadata {
  const partage = { title: titre, description, images: [{ url: "/partage.jpg", width: 1200, height: 630, alt: site.titre }] };
  return {
    title: titre === site.titre ? { absolute: titre } : titre,
    description,
    alternates: { canonical: chemin },
    openGraph: { ...partage, url: chemin, siteName: site.nom, locale: "fr_FR", type: "website" },
    twitter: { ...partage, card: "summary_large_image" },
  };
}

/** L'entreprise et le site, pour Google. Seulement des faits écrits sur les pages. */
export const donneesSite = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfessionalService",
      "@id": `${ADRESSE}/#entreprise`,
      name: site.nom,
      url: ADRESSE,
      description: site.description,
      image: `${ADRESSE}/partage.jpg`,
      address: { "@type": "PostalAddress", addressLocality: "La Rochelle", addressCountry: "FR" },
      areaServed: "La Rochelle",
      founder: { "@type": "Person", name: site.nom, url: `${ADRESSE}/a-propos` },
    },
    { "@type": "WebSite", "@id": `${ADRESSE}/#site`, url: ADRESSE, name: site.nom, inLanguage: "fr-FR", publisher: { "@id": `${ADRESSE}/#entreprise` } },
  ],
};

export function filAriane(etapes: readonly { nom: string; chemin: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: etapes.map(({ nom, chemin }, i) => ({ "@type": "ListItem", position: i + 1, name: nom, item: `${ADRESSE}${chemin}` })),
  };
}

/** JSON sûr dans une balise `<script>` : aucun texte ne peut la refermer. */
export function jsonSur(donnees: object): string {
  return JSON.stringify(donnees).replace(/</g, "\\u003c");
}
