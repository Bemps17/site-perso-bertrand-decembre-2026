import { DefaultTemplate } from "@payloadcms/next/templates";
import { Link, SetStepNav } from "@payloadcms/ui";
import { redirect } from "next/navigation";
import type { AdminViewServerProps } from "payload";
import { DEMANDES } from "@/content/admin/demandes";
import { fichesDesDemandes } from "@/lib/clients/fiches";
import { ETATS, listerDemandes } from "@/lib/contact/demandes";
import { FicheDemande } from "./fiche-demande";

export async function Demandes({ initPageResult, params, searchParams }: AdminViewServerProps) {
  const { req, permissions, visibleEntities, locale } = initPageResult;
  // Payload n'ajoute pas de contrôle aux écrans maison.
  if (!req.user) redirect("/admin/login?redirect=/admin/demandes");
  const etat = ETATS.find((e) => e === searchParams?.etat) ?? "a-traiter";
  const aEffacer = await listerDemandes(req.payload, "a-effacer");
  const demandes = etat === "a-effacer" ? aEffacer : await listerDemandes(req.payload, etat);
  const fiches = await fichesDesDemandes(req.payload, demandes.map((d) => `${d.sorte}-${d.id}`));
  // « À effacer » n'apparaît que lorsqu'il y a quelque chose à y faire.
  const onglets = ETATS.filter((e) => e !== "a-effacer" || aEffacer.length > 0 || e === etat);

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
          {onglets.map((e) => (
            <Link key={e} href={`/admin/demandes?etat=${e}`} className="filtre" aria-current={e === etat ? "page" : undefined} prefetch={false}>
              {DEMANDES.onglets[e]}
            </Link>
          ))}
        </nav>
        {etat === "a-effacer" && demandes.length > 0 && <p className="mt-6 max-w-[55ch] text-lg text-brume">{DEMANDES.effacerAide}</p>}
        {demandes.length === 0 ? (
          <p className="mt-10 max-w-[40ch] text-lg text-brume">
            {DEMANDES.vide[etat]}
          </p>
        ) : (
          <ul className="mt-4 divide-y divide-white/15">
            {demandes.map((d, i) => (
              <FicheDemande key={`${d.sorte}-${d.id}`} demande={d} principale={i === 0 && etat !== "a-effacer"} effacer={etat === "a-effacer"} fiche={fiches.get(`${d.sorte}-${d.id}`)} />
            ))}
          </ul>
        )}
      </div>
    </DefaultTemplate>
  );
}
