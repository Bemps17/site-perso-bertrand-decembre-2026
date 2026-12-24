import { Link } from "@payloadcms/ui";
import { DOCUMENT, PART, SORTE, nomEtat } from "@/content/admin/documents";
import type { Document } from "@/lib/documents/documents";
import { depassee, euros } from "@/lib/documents/regles";
import { jour } from "@/lib/contact/affichage";
import { Icone } from "../icone";

export function Etiquette({ document: d }: { document: Document }) {
  const enRetard = d.etat === "emis" && depassee(d.limiteLe);
  return <span className="etiquette" data-etat={enRetard ? "retard" : d.etat}>{nomEtat(d.sorte, d.etat, enRetard)}</span>;
}

/** Un devis, une facture ou un avoir dans une liste. */
export function LigneDocument({ document: d, avecClient = true }: { document: Document; avecClient?: boolean }) {
  const nom = [d.sorte === "facture" ? PART[d.part] : SORTE[d.sorte], d.numero].filter(Boolean).join(" ");
  const quand = d.etat === "emis" && d.limiteLe && d.sorte !== "avoir" ? `${DOCUMENT.limite[d.sorte]} ${jour(d.limiteLe)}` : d.emisLe && jour(d.emisLe);
  return (
    <li>
      <Link href={`/admin/documents/${d.id}`} className="ligne-client" prefetch={false}>
        <span className="min-w-0">
          <span className="block text-lg font-semibold">{avecClient ? d.nomClient : nom}</span>
          <span className="block text-brume">{[avecClient && nom, d.contenu.titre].filter(Boolean).join(" · ")}</span>
        </span>
        <span className="min-w-0">
          <span className="flex flex-wrap items-center gap-x-3 gap-y-1">
            <Etiquette document={d} />
            <span className="font-semibold tabular-nums">{euros(d.net, false)}</span>
          </span>
          {quand && <span className="mt-1 block text-brume">{quand}</span>}
        </span>
        <Icone nom="ouvrir" className="size-5 text-brume" />
      </Link>
    </li>
  );
}
