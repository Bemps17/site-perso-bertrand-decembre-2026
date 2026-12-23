import { DefaultTemplate } from "@payloadcms/next/templates";
import { Link, SetStepNav } from "@payloadcms/ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { listerDemandes } from "@/lib/contact/demandes";
import { FicheDemande } from "./fiche-demande";

export async function Demandes({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  // Payload n'ajoute pas de contrôle aux écrans maison.
  if (!req.user) redirect("/admin/login?redirect=/admin/demandes");
  const traitees = searchParams?.etat === "traitees";
  const demandes = await listerDemandes(req.payload, traitees);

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
      <SetStepNav nav={[{ label: "Demandes" }]} />
      <div className="ecran-maison">
        <h1 className="titre-ecran">Demandes</h1>
        <nav className="mt-6 flex gap-2" aria-label="Trier les demandes">
          <Link href="/admin/demandes" className="filtre" aria-current={traitees ? undefined : "page"} prefetch={false}>
            À traiter
          </Link>
          <Link href="/admin/demandes?etat=traitees" className="filtre" aria-current={traitees ? "page" : undefined} prefetch={false}>
            Traitées
          </Link>
        </nav>
        {demandes.length === 0 ? (
          <p className="mt-10 max-w-[40ch] text-lg text-brume">
            {traitees
              ? "Rien ici pour l’instant. Une demande arrive dans cette liste quand vous touchez « C’est fait »."
              : "Tout est à jour. Les prochaines demandes envoyées depuis le site arriveront ici."}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/15">
            {demandes.map((d, i) => (
              <FicheDemande key={`${d.sorte}-${d.id}`} demande={d} principale={i === 0} />
            ))}
          </ul>
        )}
      </div>
    </DefaultTemplate>
  );
}
