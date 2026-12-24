import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "../globals.css";
import "@/prototypes/prototypes.css";

const archivo = localFont({
  src: "../fonts/archivo.woff2",
  variable: "--police-archivo",
  weight: "100 900",
  display: "swap",
  declarations: [{ prop: "font-stretch", value: "62% 125%" }],
});

export const metadata: Metadata = { title: "Maquettes de l’arrivée", robots: { index: false, follow: false } };
export const viewport: Viewport = { themeColor: "#07060d", interactiveWidget: "resizes-content" };

/** Maquettes à comparer sur téléphone. À retirer dès que Bertrand a choisi. */
export default function MiseEnPage({ children }: { children: ReactNode }) {
  return (
    <html lang="fr" className={archivo.variable} suppressHydrationWarning>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
