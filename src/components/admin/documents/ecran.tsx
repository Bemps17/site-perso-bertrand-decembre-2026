import { notFound } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { DOCUMENT, DOCUMENTS } from "@/content/admin/documents";
import { lireDocument, nomDocument } from "@/lib/documents/documents";
import { Cadre } from "../cadre";
import { VueDocument } from "./document";
import { Editeur } from "./editeur";
import { ListeDocuments, NouveauDocument } from "./liste";

/** Tout l'espace « Devis et factures ». */
export function Documents(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: DOCUMENTS.titre, url: "/admin/documents" }}
      ouvrir={async ({ payload, page, suite, params }) => {
        if (/^\d{1,9}$/.test(page) && (!suite || suite === "modifier")) {
          const complet = await lireDocument(payload, Number(page));
          if (!complet || (suite && complet.document.etat !== "brouillon")) notFound();
          const fil = [{ label: nomDocument(complet.document), url: `/admin/documents/${page}` }];
          if (!suite) return { fil, ecran: <VueDocument {...complet} /> };
          return {
            fil: [...fil, { label: DOCUMENT.modifier }],
            ecran: (
              <>
                <h1 className="titre-ecran">{nomDocument(complet.document)}</h1>
                <p className="mt-2 text-lg text-brume">{complet.client.nom}</p>
                <Editeur document={complet.document} prestations={complet.reglages.prestations} />
              </>
            ),
          };
        }
        if (suite) notFound();
        if (page === "") return { fil: [], ecran: <ListeDocuments payload={payload} params={params} /> };
        if (page === "nouveau") return { fil: [{ label: DOCUMENTS.nouveauDevis }], ecran: <NouveauDocument payload={payload} /> };
        notFound();
      }}
    />
  );
}
