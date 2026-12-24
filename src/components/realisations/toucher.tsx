import Link from "next/link";
import type { ReactNode } from "react";
import { pageRealisations as textes } from "@/content/realisations";

/** Une image se touche toujours : elle ouvre la fiche du projet. Le bouton voisin fait de même au clavier. */
export function VersFiche({ slug, children }: { slug: string; children: ReactNode }) {
  return (
    <Link href={`/realisations/${slug}`} tabIndex={-1} draggable={false} className="image-lien">
      {children}
    </Link>
  );
}

/** Dans une fiche, l'image s'agrandit en plein écran (voir `Visionneuse`). */
export function Agrandir({ vue, alt, className, children }: { vue: number; alt: string; className?: string; children: ReactNode }) {
  return (
    <button type="button" data-vue={vue} aria-haspopup="dialog" aria-label={`${textes.agrandir} : ${alt}`} className={`image-agrandir ${className ?? ""}`}>
      {children}
    </button>
  );
}
