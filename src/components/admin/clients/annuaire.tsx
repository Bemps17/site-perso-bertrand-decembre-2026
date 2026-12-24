import { Link } from "@payloadcms/ui";
import type { Payload } from "payload";
import { ANNUAIRE } from "@/content/admin/clients";
import { RECHERCHES, chercherEntreprises } from "@/lib/clients/annuaire";
import { siretsConnus } from "@/lib/clients/fiches";
import { Icone } from "../icone";
import { ajouterEntreprises } from "./actions";
import { lireRecherche, versAnnuaire } from "./adresses";
import { BoutonEnvoi } from "./bouton";

const METIERS_TRIES = Object.entries(RECHERCHES).sort(([, a], [, b]) => a.nom.localeCompare(b.nom, "fr"));

export async function Annuaire({ payload, params }: { payload: Payload; params: Record<string, unknown> }) {
  const r = lireRecherche(params);
  const lancee = ["metier", "codePostal", "nom"].some((c) => c in params);
  const erreur = !lancee ? null : !r.metier && !r.codePostal && !r.nom ? ANNUAIRE.incomplet : r.codePostal && !/^\d{5}$/.test(r.codePostal) ? ANNUAIRE.codePostalFaux : null;
  const reponse = lancee && !erreur ? await chercherEntreprises(r) : null;
  const connus = reponse?.ok ? await siretsConnus(payload, reponse.entreprises.map((e) => e.siret)) : new Set<string>();

  return (
    <>
      <h1 className="titre-ecran">{ANNUAIRE.titre}</h1>
      <p className="mt-4 max-w-[60ch] text-lg text-brume">{ANNUAIRE.intro}</p>
      <form action="/admin/clients/annuaire" className="recherche recherche-annuaire mt-6">
        <div className="champ">
          <label htmlFor="metier">{ANNUAIRE.metier}</label>
          <select id="metier" name="metier" defaultValue={r.metier ?? ""}>
            <option value="">{ANNUAIRE.metierLibre}</option>
            {METIERS_TRIES.map(([cle, { nom }]) => (
              <option key={cle} value={cle}>{nom}</option>
            ))}
          </select>
        </div>
        <div className="champ">
          <label htmlFor="codePostal">{ANNUAIRE.codePostal}</label>
          <input id="codePostal" name="codePostal" inputMode="numeric" maxLength={6} defaultValue={lancee ? r.codePostal : "17000"} />
        </div>
        <div className="champ">
          <label htmlFor="nom">{ANNUAIRE.nom}</label>
          <input id="nom" name="nom" placeholder={ANNUAIRE.nomAide} maxLength={100} defaultValue={r.nom} autoComplete="off" />
        </div>
        <button className={reponse?.ok && reponse.entreprises.length ? "bouton-verre" : "bouton-plein"}>
          <Icone nom="chercher" />
          {ANNUAIRE.chercher}
        </button>
      </form>

      {(erreur || reponse?.ok === false) && <p role="alert" className="alerte mt-6 text-lg">{erreur ?? ANNUAIRE.panne}</p>}
      {reponse?.ok && reponse.entreprises.length === 0 && <p className="mt-8 text-lg text-brume">{ANNUAIRE.aucun}</p>}
      {reponse?.ok && reponse.entreprises.length > 0 && (
        <>
          <form action={ajouterEntreprises} key={versAnnuaire(r)}>
            <p className="mt-8 text-lg font-semibold">{ANNUAIRE.total(reponse.total)}</p>
            {Object.entries(r).map(([cle, valeur]) => valeur !== undefined && <input key={cle} type="hidden" name={cle} value={valeur} />)}
            <ul className="mt-2 divide-y divide-white/15">
              {reponse.entreprises.map((e) => {
                const deja = connus.has(e.siret);
                const mention = deja ? ANNUAIRE.deja : e.refus ? ANNUAIRE.refus : e.recente && ANNUAIRE.recente;
                return (
                  <li key={e.siret}>
                    <label className="ligne-annuaire">
                      <input type="checkbox" name="siret" value={e.siret} disabled={deja || e.refus} />
                      <span className="min-w-0">
                        <span className="block text-lg font-semibold">{e.nom}</span>
                        <span className="block text-brume">{[e.adresse, [e.codePostal, e.ville].filter(Boolean).join(" ")].filter(Boolean).join(", ")}</span>
                        {mention && <span className="block text-aube">{mention}</span>}
                      </span>
                    </label>
                  </li>
                );
              })}
            </ul>
            <div className="ajouter-annuaire">
              <BoutonEnvoi className="bouton-plein">
                <Icone nom="ajouter" />
                {ANNUAIRE.ajouter}
              </BoutonEnvoi>
            </div>
          </form>
          <nav className="mt-6 flex justify-between gap-4" aria-label="Pages">
            {r.page > 1 ? <Link href={versAnnuaire({ ...r, page: r.page - 1 })} className="bouton-verre" prefetch={false}>{ANNUAIRE.precedente}</Link> : <span />}
            {r.page < reponse.pages && <Link href={versAnnuaire({ ...r, page: r.page + 1 })} className="bouton-verre" prefetch={false}>{ANNUAIRE.suivante}</Link>}
          </nav>
        </>
      )}
    </>
  );
}
