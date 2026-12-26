import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Corps } from "@/components/blog/corps";
import { Photos } from "@/components/blog/photos";
import { Credit } from "@/components/blog/credit";
import { DonneesStructurees } from "@/components/page/donnees-structurees";
import { PageSimple } from "@/components/page/page-simple";
import { Icone } from "@/components/ui/icone";
import { CATEGORIES, JOURNAL, OFFRES, blog, journal, dateLongue, minutes } from "@/content/articles";
import { lireArticles } from "@/content/articles/lire";
import { donneesArticle, filAriane, metadonnees } from "@/lib/seo";

type Props = { params: Promise<{ slug: string }> };

// Un article publié dans l'administration a sa page tout de suite, sans nouvelle mise en ligne.
export async function generateStaticParams() {
  return (await lireArticles()).map(({ slug }) => ({ slug }));
}

async function trouver(params: Props["params"]) {
  const { slug } = await params;
  const articles = await lireArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) notFound();
  // D'abord le même sujet, puis les plus récents.
  const autres = articles.filter((a) => a !== article).sort((a, b) => Number(b.categorie === article.categorie) - Number(a.categorie === article.categorie));
  return { article, autres: autres.slice(0, 2) };
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { article: a } = await trouver(params);
  return metadonnees({
    titre: a.seo.titre,
    description: a.seo.description,
    chemin: `/blog/${a.slug}`,
    partage: a.couverture?.partage ? { url: a.couverture.partage, alt: a.couverture.alt } : undefined,
    article: { publishedTime: a.publieLe, modifiedTime: a.misAJourLe },
  });
}

export default async function PageArticle({ params }: Props) {
  const { article, autres } = await trouver(params);
  const { titre, chapo, categorie, couverture, corps, sources, photos = [], publieLe, misAJourLe, origine, relu, offreLiee } = article;
  const { nom, icone } = CATEGORIES[categorie];
  const offre = offreLiee && OFFRES[offreLiee];
  const mention = !relu ? blog.aRelire : origine === "assiste" ? blog.assiste : undefined;
  return (
    <PageSimple>
      <DonneesStructurees donnees={donneesArticle(article)} />
      <DonneesStructurees
        donnees={filAriane([
          { nom: blog.titre, chemin: "/blog" },
          { nom: titre, chemin: `/blog/${article.slug}` },
        ])}
      />
      <article className="mx-auto max-w-3xl">
        <header>
          <p className="flex flex-wrap items-center gap-x-2 text-lg text-brume">
            <Icone nom={icone} className="text-aube" />
            {nom}
            {categorie !== JOURNAL && (
              <>
                <span aria-hidden="true">·</span>
                {`${minutes(corps)} ${blog.minutes}`}
              </>
            )}
          </p>
          <h1 className="titre-section mt-4 md:text-6xl">{titre}</h1>
          <p className="mt-6 text-xl font-semibold text-pretty md:text-2xl">{chapo}</p>
          <p className="mt-4 text-brume">
            <time dateTime={publieLe}>{dateLongue(publieLe)}</time>
            {misAJourLe && (
              <>
                {`. ${blog.misAJour} `}
                <time dateTime={misAJourLe}>{dateLongue(misAJourLe)}</time>
              </>
            )}
          </p>
        </header>
        {photos.length > 0 && (
          <div className="mt-10">
            <Photos photos={photos} toutes priorite />
          </div>
        )}
        {couverture && photos.length === 0 && (
          <figure className="mt-10">
            <Image
              src={couverture.fichier}
              alt={couverture.alt}
              width={couverture.largeur}
              height={couverture.hauteur}
              priority
              sizes="(min-width: 768px) 48rem, 92vw"
              className="h-auto w-full rounded-[1.75rem]"
            />
            <Credit nom={couverture.credit} lien={couverture.creditLien} />
          </figure>
        )}
        <div className="plaque mt-10 p-6 md:p-12">
          <div className="corps-article">
            <Corps noeuds={corps.children ?? []} />
          </div>
          {(sources.length > 0 || mention) && (
            <footer className="mt-12 border-t border-white/15 pt-8">
              {sources.length > 0 && (
                <>
                  <h2 className="text-xl font-semibold">{blog.sources}</h2>
                  <ul className="mt-3 grid gap-1">
                    {sources.map((s) => (
                      <li key={s.adresse}>
                        <a href={s.adresse} className="inline-block py-2 font-semibold underline underline-offset-4">
                          {s.titre}
                        </a>
                        <span className="text-brume">{`, ${blog.consulte} ${dateLongue(s.consulteLe)}`}</span>
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {mention && <p className={`mt-6 ${relu ? "text-brume" : "text-halo"}`}>{mention}</p>}
            </footer>
          )}
        </div>
        {offre && (
          <Link href={`/${offreLiee}`} className="plaque group mt-6 flex items-center gap-4 p-6 text-lg font-semibold md:px-12">
            <Icone nom={offre.icone} className="size-7 text-aube" />
            <span className="grow group-hover:text-halo">{offre.texte}</span>
            <Icone nom="avancer" className="size-6 text-aube" />
          </Link>
        )}
      </article>
      <nav aria-label={blog.autres} className="mx-auto mt-20 max-w-3xl">
        {autres.length > 0 && (
          <>
            <h2 className="text-3xl font-bold">{blog.autres}</h2>
            <ul className="mt-4 divide-y divide-white/15 border-y border-white/15">
              {autres.map((a) => (
                <li key={a.slug}>
                  <Link href={`/blog/${a.slug}`} className="group flex items-center gap-4 py-5 text-xl font-semibold">
                    <Icone nom={CATEGORIES[a.categorie].icone} className="size-6 text-aube" />
                    <span className="grow text-pretty group-hover:text-halo">{a.titre}</span>
                    <Icone nom="avancer" className="size-6 text-aube" />
                  </Link>
                </li>
              ))}
            </ul>
          </>
        )}
        <Link href={categorie === JOURNAL ? journal.chemin : "/blog"} className="bouton-verre mt-8">
          <Icone nom="revenir" />
          {categorie === JOURNAL ? journal.titre : blog.tous}
        </Link>
      </nav>
    </PageSimple>
  );
}
