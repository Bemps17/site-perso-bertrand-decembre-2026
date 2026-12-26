import Link from "next/link";
import { Carte } from "@/components/blog/carte";
import { PageSimple } from "@/components/page/page-simple";
import { Icone } from "@/components/ui/icone";
import { CATEGORIES, JOURNAL, blog, journal, type Categorie } from "@/content/articles";
import { lireBillets } from "@/content/articles/lire";
import { metadonnees } from "@/lib/seo";

export async function generateMetadata() {
  const vide = (await lireBillets()).length === 0;
  return {
    ...metadonnees({ titre: blog.recherche, description: blog.description, chemin: "/blog" }),
    ...(vide && { robots: { index: false } }),
  };
}

export default async function Blog() {
  const billets = await lireBillets();
  const sujets = (Object.keys(CATEGORIES) as Categorie[]).filter((c) => billets.some((b) => b.categorie === c));
  return (
    <PageSimple>
      <div className="blog">
        <h1 className="titre">{blog.titre}</h1>
        <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{billets.length > 0 ? blog.texte : blog.vide}</p>
        {sujets.length > 1 && (
          <fieldset className="mt-10 flex flex-wrap gap-3">
            <legend className="sr-only">{blog.filtre}</legend>
            {(["tout", ...sujets] as const).map((s) => (
              <label key={s} className="sujet">
                <input type="radio" name="sujet" id={`sujet-${s}`} defaultChecked={s === "tout"} className="absolute inset-0 cursor-pointer opacity-0" />
                {s !== "tout" && <Icone nom={CATEGORIES[s].icone} className="size-[1.125rem]" />}
                {s === "tout" ? blog.tout : CATEGORIES[s].nom}
              </label>
            ))}
          </fieldset>
        )}
        {sujets.includes(JOURNAL) && (
          <Link href={journal.chemin} className="plaque group mt-8 flex items-center gap-4 p-5 text-lg font-semibold md:max-w-xl">
            <Icone nom="photo" className="size-6 text-aube" />
            <span className="grow group-hover:text-halo">{journal.vers}</span>
            <Icone nom="avancer" className="size-5 text-aube" />
          </Link>
        )}
        <ul className="mt-10 grid gap-8 md:mt-14 md:grid-cols-2 md:gap-10">
          {billets.map((b, i) => (
            <li key={b.format === "article" ? b.slug : b.adresse} data-sujet={b.categorie}>
              <Carte billet={b} premiere={i === 0} />
            </li>
          ))}
        </ul>
        {billets.length > 0 && (
          <a href="/blog/flux.xml" className="mt-10 inline-flex min-h-11 items-center gap-2 text-brume underline underline-offset-4">
            <Icone nom="flux" className="size-[1.125rem]" />
            {blog.flux}
          </a>
        )}
      </div>
    </PageSimple>
  );
}
