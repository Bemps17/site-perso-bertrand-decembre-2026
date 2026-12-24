import { Link } from "@payloadcms/ui";
import { creneaux } from "@/content/contact";
import { echeances, lignesPrecisions, typesProjet } from "@/content/devis";
import { CLIENTS } from "@/content/admin/clients";
import { DEMANDES } from "@/content/admin/demandes";
import { delaiDeRappel, jour, numeroLisible, quand } from "@/lib/contact/affichage";
import type { Demande } from "@/lib/contact/demandes";
import { marquerTraitee, remettreATraiter, supprimer } from "./actions";
import { creerDepuisDemande } from "./clients/actions";
import { Icone } from "./icone";

/**
 * `principale` : la demande qui attend depuis le plus longtemps porte le seul bouton orange.
 * `fiche` : le numéro de la fiche client déjà créée depuis cette demande.
 * `effacer` : la demande arrive au bout de l'année promise, il reste à l'effacer ou à la garder.
 */
export function FicheDemande({ demande: d, principale = false, effacer = false, fiche }: { demande: Demande; principale?: boolean; effacer?: boolean; fiche?: number }) {
  const traitee = d.traite_le !== null;
  const delai = delaiDeRappel(d.cree_le);
  const joindre = principale ? "bouton-plein" : "bouton-verre";
  const cible = (
    <>
      <input type="hidden" name="sorte" value={d.sorte} />
      <input type="hidden" name="id" value={d.id} />
    </>
  );

  const versFiche = fiche ? (
    <Link href={`/admin/clients/${fiche}`} className="bouton-verre" prefetch={false}>
      <Icone nom="clients" />
      {CLIENTS.demandeVoir}
    </Link>
  ) : (
    <form action={creerDepuisDemande}>
      {cible}
      <button className="bouton-verre">
        <Icone nom="nouveau-client" />
        {CLIENTS.demandeCreer}
      </button>
    </form>
  );

  return (
    <li className="py-7">
      <p className="flex items-center gap-2 text-brume">
        <Icone nom={d.sorte} className="size-4.5 text-aube" />
        {d.sorte === "rappel" ? "Rappel" : "Devis"} demandé {quand(d.cree_le)}
      </p>
      <h2 className="mt-2 text-2xl font-bold tabular-nums">{d.sorte === "devis" ? d.nom : d.telephone && numeroLisible(d.telephone)}</h2>

      {d.sorte === "devis" && (
        <>
          <p className="mt-1 font-semibold">{typesProjet[d.type_projet]}</p>
          <p className="mt-2 max-w-[65ch] text-lg whitespace-pre-line">{d.besoin}</p>
          {lignesPrecisions(d.precisions).map((l) => (
            <p key={l} className="mt-1 max-w-[65ch] break-words">{l}</p>
          ))}
          <p className="mt-2 text-brume">
            {[d.echeance && echeances[d.echeance], d.telephone && numeroLisible(d.telephone), d.email].filter(Boolean).join(" · ")}
          </p>
        </>
      )}
      {d.sorte === "rappel" && d.creneau && <p className="mt-1">Plutôt : {creneaux[d.creneau].toLowerCase()}</p>}

      {effacer ? (
        <p className="mt-2 flex items-center gap-2 font-semibold text-halo">
          <Icone nom="retard" className="size-4.5" />
          {DEMANDES.effacerAvant(jour(d.effacer_avant))}
        </p>
      ) : traitee ? (
        <p className="mt-1 text-brume">Traitée {quand(d.traite_le!)}</p>
      ) : (
        <p className={`mt-2 flex items-center gap-2 ${delai.retard ? "font-semibold text-halo" : "text-brume"}`}>
          {delai.retard && <Icone nom="retard" className="size-4.5" />}
          {delai.texte}
        </p>
      )}

      <div className="mt-5 flex flex-wrap justify-end gap-3 md:justify-start">
        {traitee || effacer ? (
          <>
            <details className="confirmer">
              <summary className="bouton-verre">
                <Icone nom="supprimer" />
                Supprimer
              </summary>
              <form action={supprimer} className="mt-3">
                {cible}
                <p>Elle disparaîtra pour toujours.</p>
                <button className="bouton-verre mt-2 text-halo">Oui, supprimer</button>
              </form>
            </details>
            <form action={effacer ? marquerTraitee : remettreATraiter}>
              {cible}
              <button className="bouton-verre">
                <Icone nom="remettre" />
                {effacer ? DEMANDES.garder : DEMANDES.remettre}
              </button>
            </form>
            {!effacer && versFiche}
          </>
        ) : (
          <>
            <form action={marquerTraitee}>
              {cible}
              <button className="bouton-verre">
                <Icone nom="valide" />
                C’est fait
              </button>
            </form>
            {versFiche}
            {d.telephone && (
              <a className="bouton-verre" href={`https://wa.me/${d.telephone.slice(1)}`} target="_blank" rel="noreferrer">
                <Icone nom="whatsapp" />
                WhatsApp
              </a>
            )}
            {d.sorte === "devis" && d.email && (
              <a className={d.telephone ? "bouton-verre" : joindre} href={`mailto:${d.email}`}>
                <Icone nom="email" />
                Écrire
              </a>
            )}
            {d.telephone && (
              <a className={joindre} href={`tel:${d.telephone}`}>
                <Icone nom="rappel" />
                Appeler
              </a>
            )}
          </>
        )}
      </div>
    </li>
  );
}
