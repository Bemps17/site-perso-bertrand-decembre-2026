import { Link } from "@payloadcms/ui";
import { notFound } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { REDIGER } from "@/content/admin/rediger";
import { avoirCle } from "@/lib/redaction/groq";
import { Cadre } from "../cadre";
import { Icone } from "../icone";
import { Cle, Coller, Ecrire } from "./formulaires";

const ADRESSES = { ia: "/admin/rediger", coller: "/admin/rediger/coller" } as const;

/** Un article écrit avec l'IA, ou un texte déjà prêt : les deux finissent en brouillon. */
export function Rediger(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: "Blog", url: "/admin/collections/articles" }}
      ouvrir={async ({ payload, page, suite }) => {
        if (suite || (page !== "" && page !== "coller")) notFound();
        const ici = page === "coller" ? "coller" : "ia";
        const cle = await avoirCle(payload);
        return {
          fil: [{ label: REDIGER.titre }],
          ecran: (
            <>
              <h1 className="titre-ecran">{REDIGER.titre}</h1>
              <nav className="mt-6 flex flex-wrap gap-2" aria-label={REDIGER.titre}>
                {(["ia", "coller"] as const).map((o) => (
                  <Link key={o} href={ADRESSES[o]} className="filtre" aria-current={o === ici ? "page" : undefined} prefetch={false}>{REDIGER.onglets[o]}</Link>
                ))}
              </nav>
              {ici === "coller" ? <Coller /> : (
                <>
                  {cle && <Ecrire />}
                  <Cle presente={cle} />
                </>
              )}
            </>
          ),
        };
      }}
    />
  );
}

/** En tête de la liste des articles. */
export function Raccourci() {
  return (
    <Link href={ADRESSES.ia} className="bouton-verre mb-6 self-start no-underline!" prefetch={false}>
      <Icone nom="ia" />
      {REDIGER.raccourci}
    </Link>
  );
}
