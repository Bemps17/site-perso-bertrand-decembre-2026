import { DefaultTemplate } from "@payloadcms/next/templates";
import { SetStepNav } from "@payloadcms/ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { getSafeRedirect } from "payload/shared";
import type { ReactNode } from "react";
import { listerAppareils } from "@/cms/appareils";
import { etatDouble } from "@/cms/double-authentification";
import { Logo } from "@/components/ui/logo";
import { SECURITE } from "@/content/admin/acces";
import { etatIA } from "@/lib/ia/acces";
import { FormulaireConnexion, FormulaireCreation } from "./acces-formulaires";
import { Appareils } from "./appareils";
import { VotreIA } from "./ia";
import { DoubleAuthentification, MotDePasse } from "./securite";

const suiteSure = (redirection: string | string[] | undefined) => getSafeRedirect({ fallbackTo: "/admin", redirectTo: redirection ?? "" });

function Cadre({ children }: { children: ReactNode }) {
  return (
    <main className="acces">
      <Logo className="h-9 w-auto text-aube" />
      {children}
    </main>
  );
}

export function Connexion({ initPageResult, searchParams }: AdminViewServerProps) {
  const suite = suiteSure(searchParams?.redirect);
  if (initPageResult.req.user) redirect(suite);
  return (
    <Cadre>
      <FormulaireConnexion suite={suite} />
    </Cadre>
  );
}

/** Payload n'affiche cet écran que tant qu'aucun compte n'existe, et le serveur refuse toute création ensuite. */
export function PremierCompte() {
  return (
    <Cadre>
      <FormulaireCreation />
    </Cadre>
  );
}

export async function Securite({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  if (!req.user) redirect("/admin/login?redirect=/admin/securite");
  const [etat, appareils, ia] = await Promise.all([etatDouble(req.payload, req.user.id), listerAppareils(req.payload, req.user), etatIA(req.payload)]);
  return (
    <DefaultTemplate
      i18n={req.i18n}
      locale={locale}
      params={params}
      payload={req.payload}
      permissions={permissions}
      req={req}
      searchParams={searchParams}
      user={req.user}
      visibleEntities={visibleEntities}
    >
      <SetStepNav nav={[{ label: SECURITE.titre }]} />
      <div className="ecran-maison securite">
        <h1 className="titre-ecran">{SECURITE.titre}</h1>
        <DoubleAuthentification {...etat} />
        <Appareils liste={appareils} />
        <VotreIA etat={ia} />
        <MotDePasse compte={req.user.id} email={req.user.email ?? ""} />
      </div>
    </DefaultTemplate>
  );
}
