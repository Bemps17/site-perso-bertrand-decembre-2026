import Image from "next/image";
import type { Realisation } from "@/content/realisations";
import { Agrandir, VersFiche } from "./toucher";

const TELEPHONE = 1000;

/**
 * Les deux captures d'une réalisation : un ordinateur et un téléphone, ou deux téléphones.
 * Avec `vers`, les toucher ouvre la fiche. Sans, chacune s'agrandit.
 */
export function Ecrans({ captures, priorite, vers }: Pick<Realisation, "captures"> & { priorite?: boolean; vers?: string }) {
  const [grande, petite] = captures;
  const duo = grande.largeur < TELEPHONE;
  const TEL = "border shadow-2xl shadow-black";
  const places = duo ? ["w-[42%] md:w-[27%]", "w-[42%] md:w-[27%]"] : ["block w-full md:w-[94%]", "absolute right-0 bottom-0 w-[36%] md:w-[23%]"];
  const cadres = duo
    ? [`${TEL} rounded-[1.1rem] border-white/20 md:rounded-[1.75rem]`, `${TEL} rounded-[1.1rem] border-white/20 md:rounded-[1.75rem]`]
    : ["rounded-lg border border-white/20 md:rounded-2xl", `${TEL} rounded-[1.1rem] border-white/25 md:rounded-[1.5rem]`];
  const tailles = duo
    ? ["(min-width: 768px) 300px, 40vw", "(min-width: 768px) 300px, 40vw"]
    : ["(min-width: 1200px) 960px, 84vw", "(min-width: 768px) 230px, 40vw"];

  const images = [grande, petite].map((c, i) => {
    const image = (
      <Image
        key={c.fichier}
        src={c.fichier}
        alt={c.alt}
        width={c.largeur}
        height={c.hauteur}
        priority={priorite && (duo || i === 0)}
        sizes={tailles[i]}
        className={`h-auto ${cadres[i]} ${vers ? places[i] : "w-full"}`}
      />
    );
    return vers ? (
      image
    ) : (
      <Agrandir key={c.fichier} vue={i} alt={c.alt} className={places[i]}>
        {image}
      </Agrandir>
    );
  });
  const ecrans = <div className={`ecrans aspect-square md:aspect-[16/10] ${duo ? "flex items-center justify-center gap-[6%]" : "relative"}`}>{images}</div>;
  return vers ? <VersFiche slug={vers}>{ecrans}</VersFiche> : ecrans;
}
