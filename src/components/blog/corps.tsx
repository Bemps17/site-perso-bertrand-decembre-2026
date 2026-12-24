import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { typo, type Noeud } from "@/content/articles";
import type { Image as Photo } from "@/cms/types";
import { Credit } from "./credit";

const GRAS = 1;
const ITALIQUE = 2;

/** Seulement une adresse web, une page du site, un e-mail ou un téléphone : jamais de code dans un lien. */
function adresseSure(url: unknown): string | undefined {
  return typeof url === "string" && /^(https?:\/\/|\/(?!\/)|#|mailto:|tel:)/i.test(url) ? url : undefined;
}

function Lien({ url, nouvelOnglet, children }: { url: unknown; nouvelOnglet?: boolean; children: ReactNode }) {
  const href = adresseSure(url);
  if (!href) return children;
  if (href.startsWith("/")) return <Link href={href}>{children}</Link>;
  return (
    <a href={href} {...(nouvelOnglet && { target: "_blank", rel: "noreferrer" })}>
      {children}
    </a>
  );
}

function Morceau({ noeud }: { noeud: Noeud }): ReactNode {
  const dedans = noeud.children && <Corps noeuds={noeud.children} />;
  const champs = (noeud.fields ?? {}) as Record<string, unknown>;
  switch (noeud.type) {
    case "text": {
      const format = Number(noeud.format) || 0;
      let texte: ReactNode = typo(String(noeud.text ?? ""));
      if (format & ITALIQUE) texte = <em>{texte}</em>;
      if (format & GRAS) texte = <strong>{texte}</strong>;
      return texte;
    }
    case "linebreak":
      return <br />;
    case "paragraph":
      return noeud.children?.length ? <p>{dedans}</p> : null;
    case "heading":
      return noeud.tag === "h3" ? <h3>{dedans}</h3> : <h2>{dedans}</h2>;
    case "list":
      return noeud.listType === "number" ? <ol>{dedans}</ol> : <ul>{dedans}</ul>;
    case "listitem":
      return <li>{dedans}</li>;
    case "quote":
      return <blockquote>{dedans}</blockquote>;
    case "link":
    case "autolink":
      return <Lien url={champs.url} nouvelOnglet={Boolean(champs.newTab)}>{dedans}</Lien>;
    case "block":
      return champs.blockType === "encadre" ? (
        <div className="encadre">
          <Icone nom="retenir" className="mt-0.5 size-7 text-aube" />
          <p>{typo(String(champs.texte ?? ""))}</p>
        </div>
      ) : null;
    case "upload": {
      const photo = noeud.value as Photo | number;
      if (typeof photo !== "object" || !photo.url || !photo.width || !photo.height) return null;
      return (
        <figure>
          <Image src={photo.url} alt={photo.alt} width={photo.width} height={photo.height} sizes="(min-width: 768px) 42rem, 90vw" className="h-auto w-full rounded-2xl" />
          <Credit nom={photo.credit} lien={photo.creditLien} />
        </figure>
      );
    }
    default:
      return dedans;
  }
}

/** Le texte d'un article, écrit dans l'administration. */
export function Corps({ noeuds }: { noeuds: readonly Noeud[] }) {
  return noeuds.map((n, i) => <Morceau key={i} noeud={n} />);
}
