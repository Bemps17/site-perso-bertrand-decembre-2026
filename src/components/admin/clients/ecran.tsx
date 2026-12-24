import { DefaultTemplate } from "@payloadcms/next/templates";
import { SetStepNav } from "@payloadcms/ui";
import { notFound, redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { ANNUAIRE, CLIENTS, FICHE, IMPORT } from "@/content/admin/clients";
import { lireClient } from "@/lib/clients/fiches";
import { Annuaire } from "./annuaire";
import { FicheClient } from "./fiche";
import { FormulaireFiche, FormulaireImport } from "./formulaires";
import { ListeClients } from "./liste";

/** Tout l'espace « Clients » : la liste, une fiche, sa modification, l'annuaire et l'import. */
export async function Clients({ initPageResult, params, searchParams = {} }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  // Payload n'ajoute pas de contrôle aux écrans maison.
  if (!req.user) redirect("/admin/login?redirect=/admin/clients");
  const { payload } = req;
  const [, page = "", suite, ...reste] = (params?.segments ?? []) as string[];
  const fil: { label: string; url?: string }[] = [{ label: CLIENTS.titre, url: "/admin/clients" }];
  let ecran;

  if (reste.length > 0) notFound();
  if (/^\d{1,9}$/.test(page) && (!suite || suite === "modifier")) {
    const trouve = await lireClient(payload, Number(page));
    if (!trouve) notFound();
    fil.push({ label: trouve.client.nom, url: `/admin/clients/${page}` });
    if (suite) fil.push({ label: FICHE.modifier });
    ecran = suite ? <FormulaireFiche client={trouve.client} /> : <FicheClient {...trouve} />;
  } else if (suite) notFound();
  else if (page === "") ecran = <ListeClients payload={payload} params={searchParams} />;
  else if (page === "nouveau") {
    fil.push({ label: FICHE.nouvelle });
    ecran = <FormulaireFiche />;
  } else if (page === "annuaire") {
    fil.push({ label: ANNUAIRE.titre });
    ecran = <Annuaire payload={payload} params={searchParams} />;
  } else if (page === "importer") {
    fil.push({ label: IMPORT.titre });
    ecran = <FormulaireImport />;
  } else notFound();

  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={fil} />
      <div className="ecran-maison espace-clients">{ecran}</div>
    </DefaultTemplate>
  );
}
