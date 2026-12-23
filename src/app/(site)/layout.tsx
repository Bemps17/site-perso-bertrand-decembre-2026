import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import { BandeauApercu } from "@/components/apercu/bandeau";
import { Onglets } from "@/components/navigation/onglets";
import { site } from "@/content/site";
import { lienWhatsapp } from "@/lib/contact/whatsapp";
import { INDEXABLE } from "@/lib/en-tetes";
import "../globals.css";

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--police-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = {
  title: { default: site.titre, template: `%s | ${site.nom}` },
  description: site.description,
  robots: { index: INDEXABLE, follow: INDEXABLE },
};

// Le clavier du téléphone réduit la page : la fenêtre de contact reste au-dessus de lui.
export const viewport: Viewport = { themeColor: "#07060d", interactiveWidget: "resizes-content" };

export default function MiseEnPage({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={archivo.variable}>
      <body className="font-sans antialiased">
        <BandeauApercu />
        {children}
        <Onglets whatsapp={lienWhatsapp()} />
      </body>
    </html>
  );
}
