import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BandeauApercu } from "@/components/apercu/bandeau";
import { Pied } from "@/components/page/pied";
import { Entete } from "@/components/navigation/entete";
import { Fond } from "@/scene/fond/fond";
import { lireBillets } from "@/content/articles/lire";
import { navigation, site } from "@/content/site";
import { lienWhatsapp } from "@/lib/contact/whatsapp";
import { SCRIPT_INSTALLATION } from "@/lib/installation";
import { SCRIPT_MODE } from "@/lib/mode-depart";
import { INDEXABLE } from "@/lib/en-tetes";
import { ADRESSE } from "@/lib/seo";
import "../globals.css";

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--police-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

// Skranji, réduite aux lettres du français. Téléchargée seulement quand le mode caméléon s'allume.
const aventure = localFont({ src: "../fonts/aventure.woff2", variable: "--police-aventure", weight: "400", display: "swap", preload: false });

export const metadata: Metadata = {
  metadataBase: new URL(ADRESSE),
  title: { default: site.titre, template: `%s | ${site.nom}` },
  description: site.description,
  robots: { index: INDEXABLE, follow: INDEXABLE },
};

// Le clavier du téléphone réduit la page : la fenêtre de contact reste au-dessus de lui.
// `cover` : dans l'appli installée, le décor passe aussi autour de la caméra, sans bande noire.
export const viewport: Viewport = { themeColor: "#07060d", interactiveWidget: "resizes-content", viewportFit: "cover" };

export default async function MiseEnPage({ children }: { children: ReactNode }) {
  // Pas de lien tant que le blog est vide.
  const blog = (await lireBillets()).length > 0;
  return (
    <html lang="fr" className={`${archivo.variable} ${aventure.variable}`} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: SCRIPT_MODE + SCRIPT_INSTALLATION }} />
      </head>
      <body className="font-sans antialiased">
        <a href="#contenu" className="evitement bouton-verre">
          {navigation.evitement}
        </a>
        <Fond />
        <Entete whatsapp={lienWhatsapp()} blog={blog} />
        <BandeauApercu />
        {children}
        <Pied />
      </body>
    </html>
  );
}
