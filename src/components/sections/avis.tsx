import { CONFIANCE } from "@/content/avis";
import type { AvisPublie } from "@/lib/avis/avis";
import { moisLisible } from "@/lib/avis/regles";

const jour = (date: string) => new Date(`${date}T12:00:00Z`).toLocaleDateString("fr-FR", { dateStyle: "long", timeZone: "Europe/Paris" });

/** Un avis entier, jamais coupé ni corrigé, avec ses deux dates : celle du travail et celle de la publication. */
export function UnAvis({ avis: a }: { avis: AvisPublie }) {
  return (
    <figure className="plaque grid content-start gap-5 p-6 md:p-8">
      <blockquote className="text-xl whitespace-pre-line text-pretty [overflow-wrap:anywhere]">{a.texte}</blockquote>
      <figcaption>
        <p className="text-lg font-semibold">{a.auteur}</p>
        {a.fonction && <p>{a.fonction}</p>}
        <p className="mt-2 text-brume">{CONFIANCE.travail(a.travail, moisLisible(a.termineLe))}</p>
        <p className="text-brume">{CONFIANCE.publie(jour(a.publieLe), a.modifieLe && jour(a.modifieLe))}</p>
      </figcaption>
      {a.reponse && (
        <div className="border-t border-white/15 pt-5">
          <p className="font-semibold">{CONFIANCE.reponse}</p>
          <p className="mt-1 text-lg whitespace-pre-line [overflow-wrap:anywhere]">{a.reponse}</p>
        </div>
      )}
    </figure>
  );
}
