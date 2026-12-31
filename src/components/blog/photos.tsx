import Image from "next/image";
import { Agrandir } from "@/components/realisations/toucher";
import { Visionneuse } from "@/components/realisations/visionneuse";
import type { Couverture } from "@/content/articles";

const VUES = 5;

/** Les photos d'une journée : la première en grand, les autres en carrés. Une photo touchée s'ouvre en plein écran. */
export function Photos({ photos, toutes = false, priorite = false }: { photos: readonly Couverture[]; /** Sinon, cinq au plus, et le compte du reste. */ toutes?: boolean; priorite?: boolean }) {
  const montrees = toutes ? photos : photos.slice(0, VUES);
  const reste = photos.length - montrees.length;
  // Une photo seule au bout de la grille prend toute la largeur.
  const seule = (i: number) => i === 0 || (i === montrees.length - 1 && i % 2 === 1);
  return (
    <Visionneuse images={photos}>
      <ul className="grid grid-cols-2 gap-1.5 overflow-hidden rounded-[1.25rem] md:gap-2">
        {montrees.map((p, i) => (
          <li key={p.fichier} className={seule(i) ? "col-span-2" : undefined}>
            <Agrandir vue={i} alt={reste > 0 && i === montrees.length - 1 ? `${p.alt} (+${reste})` : p.alt} className="block w-full">
              <Image
                src={p.fichier}
                alt={p.alt}
                width={p.largeur}
                height={p.hauteur}
                priority={priorite && i === 0}
                sizes={seule(i) ? "(min-width: 768px) 46rem, 92vw" : "(min-width: 768px) 23rem, 46vw"}
                className={`w-full object-cover ${seule(i) ? "aspect-[4/3]" : "aspect-square"}`}
              />
              {reste > 0 && i === montrees.length - 1 && (
                <span aria-hidden="true" className="zone-nuit absolute inset-0 grid place-items-center bg-ombre/60 text-4xl font-bold">{`+${reste}`}</span>
              )}
            </Agrandir>
          </li>
        ))}
      </ul>
    </Visionneuse>
  );
}
