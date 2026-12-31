import type { Metadata } from "next";
import type { Article } from "@/content/articles";
import { site } from "@/content/site";

/** Adresse du site. `ADRESSE_SITE` sera le vrai domaine au lancement. */
export const ADRESSE =
  process.env.ADRESSE_SITE ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000");

type Page = {
  titre: string;
  description: string;
  chemin: string;
  /** Image de partage propre à la page, en 1200 × 630. */
  partage?: { url: string; alt: string };
  /** Dates d'un article. */
  article?: { publishedTime: string; modifiedTime?: string };
};

const adresseEntiere = (url: string): string => new URL(url, ADRESSE).href;

/** Au-delà, Google coupe : docs/SEO.md, « Chaque page ». */
export const TITRE_MAX = 60;
export const DESCRIPTION_MAX = 155;

/** Le nom du site suit le titre, sauf s'il y est déjà ou s'il le rendrait trop long. */
export const titreComplet = (titre: string): string => {
  const avecNom = `${titre} | ${site.nom}`;
  return titre.includes(site.nom) || avecNom.length > TITRE_MAX ? titre : avecNom;
};

/** Un texte trop long s'arrête entre deux mots. */
export function raccourcir(texte: string, max = DESCRIPTION_MAX): string {
  if (texte.length <= max) return texte;
  const coupe = texte.slice(0, max);
  return `${coupe.slice(0, coupe.lastIndexOf(" ")).replace(/[\s,;:.«]+$/, "")}…`;
}

/** Titre, description, adresse de référence et aperçu de partage d'une page. */
export function metadonnees({ titre, description: texte, chemin, partage: propre, article }: Page): Metadata {
  const description = raccourcir(texte);
  const partage = { title: titre, description, images: [{ ...(propre ?? { url: "/partage.jpg", alt: site.titre }), width: 1200, height: 630 }] };
  return {
    title: { absolute: titreComplet(titre) },
    description,
    alternates: { canonical: chemin },
    openGraph: { ...partage, url: chemin, siteName: site.nom, locale: "fr_FR", ...(article ? { type: "article", ...article } : { type: "website" }) },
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
      areaServed: [{ "@type": "City", name: "La Rochelle" }, { "@type": "Country", name: "France" }],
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

/** Un article, pour Google : seulement ce que la page montre. */
export function donneesArticle({ slug, titre, chapo, couverture, publieLe, misAJourLe }: Article) {
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: titre,
    description: chapo,
    url: `${ADRESSE}/blog/${slug}`,
    mainEntityOfPage: `${ADRESSE}/blog/${slug}`,
    datePublished: publieLe,
    dateModified: misAJourLe ?? publieLe,
    inLanguage: "fr-FR",
    image: adresseEntiere(couverture?.fichier ?? "/partage.jpg"),
    author: { "@type": "Person", name: site.nom, url: `${ADRESSE}/a-propos` },
    // Le nom est répété : Google lit chaque page seule, sans aller chercher la fiche de l'accueil.
    publisher: { "@type": "ProfessionalService", "@id": `${ADRESSE}/#entreprise`, name: site.nom, url: ADRESSE },
  };
}

/** JSON sûr dans une balise `<script>` : aucun texte ne peut la refermer. */
export function jsonSur(donnees: object): string {
  return JSON.stringify(donnees).replace(/</g, "\\u003c");
}
