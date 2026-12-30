import { Icone } from "@/components/ui/icone";
import { LienVille } from "@/components/ui/lien-ville";
import { site } from "@/content/site";

/** D'où est Bertrand, et quand il se déplace. */
export function Deplacement({ className = "" }: { className?: string }) {
  return (
    <p className={`flex max-w-[44ch] items-start gap-2 text-lg text-pretty ${className}`}>
      <Icone nom="lieu" className="mt-1 size-5 shrink-0 text-aube" />
      <span>
        {site.deplacement.avant}
        <LienVille />
        {site.deplacement.apres}
      </span>
    </p>
  );
}
