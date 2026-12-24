import { notFound } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { ANNUAIRE, CLIENTS, FICHE, IMPORT } from "@/content/admin/clients";
import { lireClient } from "@/lib/clients/fiches";
import { documentsDuClient } from "@/lib/documents/documents";
import { Cadre } from "../cadre";
import { Annuaire } from "./annuaire";
import { FicheClient } from "./fiche";
import { FormulaireFiche, FormulaireImport } from "./formulaires";
import { ListeClients } from "./liste";

/** Tout l'espace « Clients » : la liste, une fiche, sa modification, l'annuaire et l'import. */
export function Clients(props: AdminViewServerProps) {
  return (
    <Cadre
      {...props}
      racine={{ label: CLIENTS.titre, url: "/admin/clients" }}
      ouvrir={async ({ payload, page, suite, params }) => {
        if (/^\d{1,9}$/.test(page) && (!suite || suite === "modifier")) {
          const trouve = await lireClient(payload, Number(page));
          if (!trouve) notFound();
          const fil = [{ label: trouve.client.nom, url: `/admin/clients/${page}` }];
          if (suite) return { fil: [...fil, { label: FICHE.modifier }], ecran: <FormulaireFiche client={trouve.client} /> };
          return { fil, ecran: <FicheClient {...trouve} documents={await documentsDuClient(payload, trouve.client.id)} /> };
        }
        if (suite) notFound();
        if (page === "") return { fil: [], ecran: <ListeClients payload={payload} params={params} /> };
        if (page === "nouveau") return { fil: [{ label: FICHE.nouvelle }], ecran: <FormulaireFiche /> };
        if (page === "annuaire") return { fil: [{ label: ANNUAIRE.titre }], ecran: <Annuaire payload={payload} params={params} /> };
        if (page === "importer") return { fil: [{ label: IMPORT.titre }], ecran: <FormulaireImport /> };
        notFound();
      }}
    />
  );
}
