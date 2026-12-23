import Image from "next/image";
import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { aPropos } from "@/content/a-propos";
import { bertrand } from "@/content/accueil";

export function Bertrand() {
  return (
    <section className="grid items-center gap-8 px-5 py-24 md:grid-cols-[2fr_3fr] md:gap-16 md:px-12 md:py-36">
      <Image
        src="/media/bertrand/portrait.webp"
        alt={aPropos.portrait}
        width={1024}
        height={1536}
        sizes="(min-width: 768px) 36vw, 70vw"
        className="fondu-portrait mx-auto h-auto w-[70vw] max-w-sm md:w-full"
      />
      <div>
        <h2 className="titre-section">{bertrand.titre}</h2>
        <p className="mt-8 max-w-[46ch] text-xl leading-relaxed text-pretty md:text-2xl md:leading-relaxed">{bertrand.texte}</p>
        <Link href={bertrand.page.href} className="bouton-verre mt-8">
          {bertrand.page.texte}
          <Icone nom="avancer" />
        </Link>
      </div>
    </section>
  );
}
