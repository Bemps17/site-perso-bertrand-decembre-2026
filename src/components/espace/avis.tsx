import Link from "next/link";
import type { ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { AVIS_CLIENT } from "@/content/avis";
import type { Avis } from "@/lib/avis/avis";
import { donnerLogo, effacerAvis, retirerAccordLogo } from "@/lib/avis/actions";
import { jour } from "@/lib/contact/affichage";
import type { Session } from "@/lib/espace/acces";
import { FormulaireAvis } from "./formulaire-avis";
import { Envoi, Resultat } from "./resultat";

const { etat, logo } = AVIS_CLIENT;

function Repli({ bouton, aide, children }: { bouton: string; aide: string; children: ReactNode }) {
  return (
    <details className="repli">
      <summary className="bouton-verre">{bouton}</summary>
      <p className="mt-3 text-brume">{aide}</p>
      <div className="mt-4">{children}</div>
    </details>
  );
}

/** Visible seulement quand Bertrand a demandé un avis. */
export function VotreAvis({ avis: a, session }: { avis: Avis; session: Session }) {
  return (
    <>
      <section id="avis" aria-labelledby="titre-avis" className="plaque plaque-espace scroll-mt-28">
        <h2 id="titre-avis">{AVIS_CLIENT.titre}</h2>
        {a.texte ? (
          <>
            <Resultat key={a.version} className="text-lg font-semibold">{a.motif ? etat.refus(a.motif) : a.publieLe ? etat.publie : etat.lecture}</Resultat>
            <blockquote className="border-t border-white/15 pt-5">
              <p className="text-lg whitespace-pre-line [overflow-wrap:anywhere]">{a.texte}</p>
              <footer className="mt-2 text-brume">{[a.auteur, a.fonction].filter(Boolean).join(", ")}</footer>
            </blockquote>
            {a.publieLe && (
              <Link href="/avis" className="bouton-verre justify-self-end" prefetch={false}>
                {AVIS_CLIENT.voir}
                <Icone nom="avancer" />
              </Link>
            )}
            {/* La clé referme le formulaire une fois l'avis modifié. */}
            <Repli key={a.version} bouton={AVIS_CLIENT.modifier} aide={AVIS_CLIENT.modifierAide}>
              <FormulaireAvis depart={{ texte: a.texte, auteur: a.auteur!, fonction: a.fonction ?? "" }} />
            </Repli>
            <Repli bouton={AVIS_CLIENT.retirer} aide={AVIS_CLIENT.retirerAide}>
              <Envoi action={effacerAvis}>
                <button className="bouton-verre">{AVIS_CLIENT.retirerOui}</button>
              </Envoi>
            </Repli>
          </>
        ) : (
          <>
            <Resultat className="text-lg text-pretty">{AVIS_CLIENT.texte(a.travail)}</Resultat>
            <FormulaireAvis depart={{ texte: "", auteur: session.nom, fonction: session.entreprise === session.nom ? "" : session.entreprise }} />
          </>
        )}
      </section>

      <section aria-labelledby="titre-logo" className="plaque plaque-espace">
        <h2 id="titre-logo">{logo.titre}</h2>
        {a.logoAccordLe ? (
          <>
            <Resultat key="donne" className="text-lg">
              {logo.donne(jour(a.logoAccordLe))}
              {!a.logoImage && ` ${logo.depot}`}
            </Resultat>
            <Repli bouton={logo.reprendre} aide={logo.reprendreAide}>
              <Envoi action={retirerAccordLogo}>
                <button className="bouton-verre">{logo.reprendreOui}</button>
              </Envoi>
            </Repli>
          </>
        ) : (
          <>
            <Resultat key="demande" className="text-lg">{logo.texte}</Resultat>
            <p className="text-lg text-pretty">{logo.accord(session.entreprise)}</p>
            <Envoi action={donnerLogo} className="justify-self-end">
              <button className="bouton-plein">
                <Icone nom="valide" />
                {logo.donner}
              </button>
            </Envoi>
          </>
        )}
      </section>
    </>
  );
}
