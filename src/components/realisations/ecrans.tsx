import Image from "next/image";
import type { Realisation } from "@/content/realisations";

const TELEPHONE = 1000;

/** Les deux captures d'une réalisation : un ordinateur et un téléphone, ou deux téléphones. */
export function Ecrans({ captures, priorite }: Pick<Realisation, "captures"> & { priorite?: boolean }) {
  const [grande, petite] = captures;
  if (grande.largeur < TELEPHONE)
    return (
      <div className="ecrans flex aspect-square items-center justify-center gap-[6%] md:aspect-[16/10]">
        {[grande, petite].map((c) => (
          <Image
            key={c.fichier}
            src={c.fichier}
            alt={c.alt}
            width={c.largeur}
            height={c.hauteur}
            priority={priorite}
            sizes="(min-width: 768px) 300px, 40vw"
            className="h-auto w-[42%] rounded-[1.1rem] border border-white/20 shadow-2xl shadow-black md:w-[27%] md:rounded-[1.75rem]"
          />
        ))}
      </div>
    );
  return (
    <div className="ecrans relative aspect-square md:aspect-[16/10]">
      <Image
        src={grande.fichier}
        alt={grande.alt}
        width={grande.largeur}
        height={grande.hauteur}
        priority={priorite}
        sizes="(min-width: 1200px) 960px, 84vw"
        className="h-auto w-full rounded-lg border border-white/20 md:w-[94%] md:rounded-2xl"
      />
      <Image
        src={petite.fichier}
        alt={petite.alt}
        width={petite.largeur}
        height={petite.hauteur}
        sizes="(min-width: 768px) 230px, 40vw"
        className="absolute right-0 bottom-0 h-auto w-[36%] rounded-[1.1rem] border border-white/25 shadow-2xl shadow-black md:w-[23%] md:rounded-[1.5rem]"
      />
    </div>
  );
}
