import Link from "next/link";
import { Photos } from "@/components/blog/photos";
import { DonneesStructurees } from "@/components/page/donnees-structurees";
import { PageSimple } from "@/components/page/page-simple";
import { Icone } from "@/components/ui/icone";
import { JOURNAL, blog, dateLongue, journal } from "@/content/articles";
import { lireArticles } from "@/content/articles/lire";
import { filAriane, metadonnees } from "@/lib/seo";

const lireJournal = async () => (await lireArticles()).filter((a) => a.categorie === JOURNAL);

export async function generateMetadata() {
  const vide = (await lireJournal()).length === 0;
  return { ...metadonnees({ titre: journal.recherche, description: journal.description, chemin: journal.chemin }), ...(vide && { robots: { index: false } }) };
}

/** Le journal en photos : un fil, de la journée la plus récente à la plus ancienne. */
export default async function Journal() {
  const jours = await lireJournal();
  return (
    <PageSimple>
      <DonneesStructurees donnees={filAriane([{ nom: blog.titre, chemin: "/blog" }, { nom: journal.titre, chemin: journal.chemin }])} />
      <div className="mx-auto max-w-3xl">
        <h1 className="titre">{journal.titre}</h1>
        <p className="mt-6 text-xl text-pretty md:text-2xl">{jours.length > 0 ? journal.texte : journal.vide}</p>
        <ol className="mt-10 grid gap-10 md:mt-14 md:gap-14">
          {jours.map((j, i) => (
            <li key={j.slug}>
              <article className="plaque p-3 md:p-5">
                {j.photos && j.photos.length > 0 && <Photos photos={j.photos} priorite={i === 0} />}
                <div className="p-3 pt-5 md:p-5 md:pt-7">
                  <time dateTime={j.publieLe} className="text-brume">{dateLongue(j.publieLe)}</time>
                  <h2 className="mt-2 text-2xl leading-tight font-bold text-balance md:text-3xl">
                    <Link href={`/blog/${j.slug}`} className="hover:text-halo">{j.titre}</Link>
                  </h2>
                  <p className="mt-3 text-lg text-pretty">{j.chapo}</p>
                  <Link href={`/blog/${j.slug}`} aria-label={`${journal.lire} : ${j.titre}`} className="mt-2 inline-flex min-h-11 items-center gap-2 font-semibold hover:text-halo">
                    {journal.lire}
                    <Icone nom="avancer" className="size-5 text-aube" />
                  </Link>
                  {!j.relu && <p className="mt-2 text-base text-halo">{blog.aRelire}</p>}
                </div>
              </article>
            </li>
          ))}
        </ol>
        <Link href="/blog" className="bouton-verre mt-12">
          <Icone nom="revenir" />
          {blog.tous}
        </Link>
      </div>
    </PageSimple>
  );
}
