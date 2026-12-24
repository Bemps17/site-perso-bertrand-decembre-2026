import { Link } from "@payloadcms/ui";
import type { DefaultServerCellComponentProps } from "payload";
import type { ReactNode } from "react";
import type { Article, Image, Realisation } from "@/cms/types";

function Ligne({ href, image, titre, children }: { href: string; image?: Image | null; titre: string; children: ReactNode }) {
  const vignette = image?.sizes?.vignette?.url ?? image?.url;
  return (
    <Link href={href} className="ligne" prefetch={false}>
      {vignette ? (
        // Déjà à la bonne taille : Payload fabrique la vignette à l'envoi.
        // eslint-disable-next-line @next/next/no-img-element
        <img src={vignette} alt="" loading="lazy" />
      ) : (
        <span className="ligne-vide" />
      )}
      <span className="min-w-0">
        <span className="block text-lg leading-snug font-semibold">{titre}</span>
        <span className="mt-0.5 block text-brume">{children}</span>
      </span>
    </Link>
  );
}

/** La première capture, le nom, la phrase. « Brouillon » ne s'affiche que s'il y a quelque chose à publier. */
export async function CelluleRealisation({ rowData, payload }: DefaultServerCellComponentProps) {
  const { id, nom, resume, captures, _status } = rowData as Realisation;
  const premiere = captures?.[0];
  const image = typeof premiere === "number" ? await payload.findByID({ collection: "images", id: premiere, depth: 0, disableErrors: true }) : premiere;
  return (
    <Ligne href={`/admin/collections/realisations/${id}`} image={image} titre={nom || "Sans nom"}>
      {_status === "draft" && <strong className="text-halo">Brouillon. </strong>}
      {resume}
    </Ligne>
  );
}

export async function CelluleArticle({ rowData, payload }: DefaultServerCellComponentProps) {
  const { id, titre, chapo, couverture, relu, _status } = rowData as Article;
  const image = typeof couverture === "number" ? await payload.findByID({ collection: "images", id: couverture, depth: 0, disableErrors: true }) : couverture;
  return (
    <Ligne href={`/admin/collections/articles/${id}`} image={image} titre={titre || "Sans titre"}>
      {_status === "draft" && <strong className="text-halo">{relu ? "Brouillon. " : "À relire. "}</strong>}
      {chapo}
    </Ligne>
  );
}

export function CelluleImage({ rowData }: DefaultServerCellComponentProps) {
  const image = rowData as Image;
  return (
    <Ligne href={`/admin/collections/images/${image.id}`} image={image} titre={image.alt}>
      {image.width} × {image.height}
    </Ligne>
  );
}
