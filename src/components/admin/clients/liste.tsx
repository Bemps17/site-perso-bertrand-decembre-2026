import { Link } from "@payloadcms/ui";
import type { Payload } from "payload";
import { CLIENTS, ETAPE, FICHE, METIER } from "@/content/admin/clients";
import { ONGLETS, PAR_PAGE, compterClients, listerClients, type Client } from "@/lib/clients/fiches";
import { echeanceLisible } from "@/lib/clients/regles";
import { ETAPES, METIERS } from "@/lib/clients/valeurs";
import { Icone } from "../icone";
import { lireTri, versListe } from "./adresses";

function Ligne({ client: c }: { client: Client }) {
  const quand = c.actionLe && echeanceLisible(c.actionLe);
  return (
    <li>
      <Link href={`/admin/clients/${c.id}`} className="ligne-client" prefetch={false}>
        <span className="min-w-0">
          <span className="block text-lg font-semibold">{c.nom}</span>
          <span className="block text-brume">{[c.metier && METIER[c.metier], c.ville].filter(Boolean).join(" · ") || c.interlocuteur}</span>
        </span>
        <span className="min-w-0">
          <span className="etiquette" data-etape={c.etape}>{c.nePlusContacter ? CLIENTS.nePlusContacter : ETAPE[c.etape]}</span>
          <span className={`mt-1 block ${quand?.retard ? "font-semibold text-halo" : "text-brume"}`}>
            {quand ? `${quand.texte} : ${c.action ?? ""}` : CLIENTS.rienDePrevu}
          </span>
        </span>
        <Icone nom="ouvrir" className="size-5 text-brume" />
      </Link>
    </li>
  );
}

export async function ListeClients({ payload, params }: { payload: Payload; params: Record<string, unknown> }) {
  const comptes = await compterClients(payload);
  const tri = lireTri(params, comptes.aFaire > 0 ? "a-faire" : "prospects");
  const { onglet, etape, metier, recherche, page } = tri;
  const { clients, total } = await listerClients(payload, tri);
  const filtree = Boolean(etape || metier || recherche);
  const nombres = { "a-faire": comptes.aFaire, "a-effacer": comptes.aEffacer, clients: comptes.etapes.gagne ?? 0, prospects: ETAPES.reduce((s, e) => s + (e === "gagne" ? 0 : (comptes.etapes[e] ?? 0)), 0) };
  // En dessous d'une dizaine de fiches, la liste se lit d'un coup d'œil : pas besoin de chercher.
  const avecRecherche = filtree || ((onglet === "prospects" || onglet === "clients") && nombres[onglet] > 8);
  const pages = Math.ceil(total / PAR_PAGE);

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="titre-ecran">{CLIENTS.titre}</h1>
        <Link href="/admin/clients/nouveau" className="bouton-plein" prefetch={false}>
          <Icone nom="ajouter" />
          {CLIENTS.ajouter}
        </Link>
      </div>

      <nav className="rangee mt-6" aria-label="Trier les fiches">
        {ONGLETS.filter((o) => o !== "a-effacer" || comptes.aEffacer > 0 || o === onglet).map((o) => (
          <Link key={o} href={versListe({ onglet: o })} className="filtre" aria-current={o === onglet ? "page" : undefined} prefetch={false}>
            {CLIENTS.onglets[o]}
            <span className="nombre">{nombres[o]}</span>
          </Link>
        ))}
      </nav>

      {onglet === "a-effacer" && total > 0 && <p className="mt-6 max-w-[55ch] text-lg text-brume">{CLIENTS.effacerAide}</p>}

      {onglet === "prospects" && nombres.prospects > 0 && (
        <nav className="rangee mt-3" aria-label="Étapes">
          {[undefined, ...ETAPES.filter((e) => e !== "gagne" && ((comptes.etapes[e] ?? 0) > 0 || e === etape))].map((e) => (
            <Link key={e ?? "toutes"} href={versListe({ ...tri, etape: e, page: 1 })} className="filtre filtre-etape" aria-current={e === etape ? "true" : undefined} prefetch={false}>
              {e ? ETAPE[e] : CLIENTS.toutes}
              {e && <span className="nombre">{comptes.etapes[e] ?? 0}</span>}
            </Link>
          ))}
        </nav>
      )}
      {avecRecherche && (
        <form action="/admin/clients" className="recherche mt-4" role="search">
          <input type="hidden" name="onglet" value={onglet} />
          {etape && <input type="hidden" name="etape" value={etape} />}
          <div className="champ">
            <input type="search" name="q" defaultValue={recherche} placeholder={CLIENTS.rechercheAide} aria-label={CLIENTS.rechercher} />
          </div>
          <div className="champ">
            <select name="metier" defaultValue={metier ?? ""} aria-label={FICHE.champs.metier}>
              <option value="">{CLIENTS.tousMetiers}</option>
              {METIERS.map((m) => (
                <option key={m} value={m}>{METIER[m]}</option>
              ))}
            </select>
          </div>
          <button className="bouton-verre">
            <Icone nom="chercher" />
            {CLIENTS.rechercher}
          </button>
        </form>
      )}

      {clients.length === 0 ? (
        <p className="mt-10 max-w-[45ch] text-lg text-brume">{filtree ? CLIENTS.aucunResultat : CLIENTS.vide[onglet]}</p>
      ) : (
        <ul className="mt-4 divide-y divide-white/15">
          {clients.map((c) => (
            <Ligne key={c.id} client={c} />
          ))}
        </ul>
      )}
      {pages > 1 && (
        <nav className="mt-6 flex items-center justify-between gap-4" aria-label="Pages">
          {page > 1 ? <Link href={versListe({ ...tri, page: page - 1 })} className="bouton-verre" prefetch={false}>Précédente</Link> : <span />}
          <span className="text-brume">Page {page} sur {pages}</span>
          {page < pages ? <Link href={versListe({ ...tri, page: page + 1 })} className="bouton-verre" prefetch={false}>Suivante</Link> : <span />}
        </nav>
      )}

      <nav className="outils" aria-label="Outils">
        <Link href="/admin/clients/annuaire" className="bouton-verre" prefetch={false}>
          <Icone nom="annuaire" />
          {CLIENTS.annuaire}
        </Link>
        <Link href="/admin/clients/importer" className="bouton-verre" prefetch={false}>
          <Icone nom="importer" />
          {CLIENTS.importer}
        </Link>
        <a href="/exporter-clients" className="bouton-verre" download>
          <Icone nom="exporter" />
          {CLIENTS.exporter}
        </a>
      </nav>
    </>
  );
}
