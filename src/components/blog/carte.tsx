import Image from "next/image";
import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { CATEGORIES, JOURNAL, blog, dateLongue, minutes, type Billet } from "@/content/articles";

/** Une carte de la liste. Tout le bloc se touche ; un lien vers un autre site ouvre ce site. */
export function Carte({ billet, premiere = false }: { billet: Billet; premiere?: boolean }) {
  const { titre, chapo, categorie, couverture, relu } = billet;
  const { nom, icone } = CATEGORIES[categorie];
  const lien = "after:absolute after:inset-0 after:rounded-[1.75rem] group-hover:text-halo";
  return (
    <article className="plaque group relative flex h-full flex-col overflow-hidden">
      <div className="relative aspect-video overflow-hidden">
        {couverture ? (
          <Image src={couverture.fichier} alt="" fill priority={premiere} sizes="(min-width: 768px) 45vw, 90vw" className="object-cover transition-transform duration-500 motion-safe:group-hover:scale-[1.03]" />
        ) : (
          <span className="grid h-full place-items-center bg-white/5">
            <Icone nom={icone} className="size-16 text-aube" />
          </span>
        )}
      </div>
      <div className="flex grow flex-col p-6 md:p-8">
        <p className="flex flex-wrap items-center gap-x-2 text-brume">
          <Icone nom={icone} className="size-[1.125rem] text-aube" />
          {nom}
          <span aria-hidden="true">·</span>
          {billet.format === "article" && categorie !== JOURNAL ? `${minutes(billet.corps)} ${blog.minutes}` : dateLongue(billet.publieLe)}
        </p>
        <h2 className="mt-3 text-2xl leading-tight font-bold text-balance md:text-3xl">
          {billet.format === "article" ? (
            <Link href={`/blog/${billet.slug}`} className={lien}>{titre}</Link>
          ) : (
            <a href={billet.adresse} className={lien}>{titre}</a>
          )}
        </h2>
        <p className="mt-3 text-lg text-pretty">{chapo}</p>
        <p aria-hidden="true" className="mt-auto flex items-center gap-2 pt-6 font-semibold">
          {billet.format === "article" ? blog.lire : `${blog.ouvrir} ${billet.site}${billet.langue === "en" ? `, ${blog.anglais}` : ""}`}
          <Icone nom={billet.format === "article" ? "avancer" : "dehors"} className="size-5 text-aube" />
        </p>
        {!relu && <p className="mt-4 text-base text-halo">{blog.aRelire}</p>}
      </div>
    </article>
  );
}
