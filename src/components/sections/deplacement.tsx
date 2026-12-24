import Link from "next/link";
import { Icone } from "@/components/ui/icone";
import { deplacement, laRochelle } from "@/content/la-rochelle";

/** Une phrase et un lien vers la page de La Rochelle. */
export function Deplacement({ className = "" }: { className?: string }) {
  return (
    <p className={`flex flex-wrap items-center gap-x-2 text-lg ${className}`}>
      <Icone nom="lieu" className="size-5 text-aube" />
      {deplacement.texte}
      <Link href={laRochelle.chemin} className="inline-flex min-h-11 items-center font-semibold underline decoration-aube underline-offset-4">
        {deplacement.lien}
      </Link>
    </p>
  );
}
