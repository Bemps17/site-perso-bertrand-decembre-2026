import Image from "next/image";
import { pageRealisations as textes, type Realisation } from "@/content/realisations";
import { VideoDemo } from "./video-demo";

const CADRE = "h-[30rem] w-auto max-w-none border border-white/20 md:h-[36rem]";

/** Les autres écrans d'un projet, à faire glisser. La vidéo, s'il y en a une, passe en premier. */
export function Galerie({ galerie, video }: Pick<Realisation, "galerie" | "video">) {
  if (galerie.length === 0 && !video) return null;
  return (
    <section className="mt-24 md:mt-36" aria-labelledby="galerie">
      <h2 id="galerie" className="titre-section">
        {textes.galerie}
      </h2>
      <ul
        tabIndex={0}
        aria-labelledby="galerie"
        className="-mx-5 mt-10 flex snap-x scroll-px-5 gap-5 overflow-x-auto px-5 pb-6 md:-mx-12 md:scroll-px-12 md:gap-8 md:px-12"
      >
        {video && (
          <li className="shrink-0 snap-start">
            <VideoDemo {...video} lire={textes.lire} pause={textes.pause} className={`${CADRE} rounded-[1.5rem]`} />
          </li>
        )}
        {galerie.map((c) => (
          <li key={c.fichier} className="shrink-0 snap-start">
            <Image
              src={c.fichier}
              alt={c.alt}
              width={c.largeur}
              height={c.hauteur}
              sizes={c.largeur > c.hauteur ? "(min-width: 768px) 920px, 770px" : "(min-width: 768px) 270px, 225px"}
              className={`${CADRE} ${c.largeur > c.hauteur ? "rounded-2xl" : "rounded-[1.5rem]"} max-md:data-[large=true]:h-auto max-md:data-[large=true]:w-[84vw]`}
              data-large={c.largeur > c.hauteur}
            />
          </li>
        ))}
      </ul>
    </section>
  );
}
