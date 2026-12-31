import type { Metadata } from "next";
import Link from "next/link";
import { pageIntrouvable } from "@/content/site";

export const metadata: Metadata = { title: pageIntrouvable.titre };

export default function Introuvable() {
  return (
    <main id="contenu" tabIndex={-1} className="outline-none flex min-h-svh flex-col items-start justify-center px-5 md:px-12">
      <h1 className="titre">{pageIntrouvable.titre}</h1>
      <p className="mt-6 text-xl text-brume">{pageIntrouvable.texte}</p>
      <Link
        href="/"
        className="bouton-plein mt-8 text-lg"
      >
        {pageIntrouvable.lien}
      </Link>
    </main>
  );
}
