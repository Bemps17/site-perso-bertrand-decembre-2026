import { DefaultTemplate } from "@payloadcms/next/templates";
import { SetStepNav } from "@payloadcms/ui";
import { notFound, redirect } from "next/navigation";
import type { AdminViewServerProps, Payload } from "payload";
import type { ReactNode } from "react";

type Etape = { label: string; url?: string };
type Ouvrir = (adresse: { payload: Payload; page: string; suite?: string; params: Record<string, unknown> }) => Promise<{ fil: Etape[]; ecran: ReactNode }>;

/** Le tour commun des écrans maison : connexion vérifiée, menu et fil d'Ariane de Payload. */
export async function Cadre({ initPageResult, params, searchParams = {}, racine, ouvrir }: AdminViewServerProps & { racine: Required<Etape>; ouvrir: Ouvrir }) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  // Payload n'ajoute pas de contrôle aux écrans maison.
  if (!req.user) redirect(`/admin/login?redirect=${racine.url}`);
  const [, page = "", suite, ...reste] = (params?.segments ?? []) as string[];
  if (reste.length > 0) notFound();
  const { fil, ecran } = await ouvrir({ payload: req.payload, page, suite, params: searchParams });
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
      <SetStepNav nav={[racine, ...fil]} />
      <div className="ecran-maison espace-clients">{ecran}</div>
    </DefaultTemplate>
  );
}
