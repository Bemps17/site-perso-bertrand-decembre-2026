import { etiquette, presentation, type Realisation } from "@/content/realisations";

/** Dit d'un coup d'œil si le projet est réel, personnel ou une démonstration, puis sous quelle forme il existe. */
export function Cadre({ projet, className = "mt-2" }: { projet: Pick<Realisation, "cadre" | "formats">; className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-3 gap-y-1.5 text-brume ${className}`}>
      <span className="rounded-md border border-aube/70 px-2 py-0.5 text-sm font-semibold text-lune">{etiquette(projet.cadre)}</span>
      <span>{presentation(projet)}</span>
    </p>
  );
}
