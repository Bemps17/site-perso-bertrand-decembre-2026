"use client";

import { useState, useTransition } from "react";
import { COMPARER } from "@/content/admin/besoins";
import { COMPARATIF } from "@/content/besoins/comparatif";
import { PRIX_MAX, type Releves } from "@/lib/besoins/comparatif";
import { enregistrerReleves, type EtatPrix } from "./actions";

/** Toutes les solutions, avec le prix que Bertrand a lu lui-même et le jour où il l'a lu. */
export function EditeurComparatif({ releves, anciens, aujourdhui }: { releves: Releves; anciens: string[]; aujourdhui: string }) {
  const [etat, setEtat] = useState<EtatPrix>({});
  const [enCours, demarrer] = useTransition();
  const faute = (nom: string) => etat.fautes?.includes(nom) ?? false;
  return (
    <form
      className="grid max-w-[60rem]"
      noValidate
      onChange={() => setEtat({})}
      onSubmit={(e) => {
        e.preventDefault();
        const champs = new FormData(e.currentTarget);
        demarrer(async () => setEtat(await enregistrerReleves(champs)));
      }}
    >
      {COMPARATIF.map((f) => (
        <section key={f.cle} aria-labelledby={f.cle} className="bloc">
          <h2 id={f.cle}>{f.titre}</h2>
          {f.fournisseurs.map((x) => (
            <fieldset key={x.cle} className="cocher">
              <legend className="sr-only">{x.nom}</legend>
              <h3><span className="text-lg font-semibold text-white">{x.nom}</span>, {x.pays}</h3>
              <ul className="grid gap-1">
                {x.plus.map((t) => <li key={t}><span className="sr-only">{COMPARER.plus} : </span>+ {t}</li>)}
                {x.moins.map((t) => <li key={t} className="text-brume"><span className="sr-only">{COMPARER.moins} : </span>− {t}</li>)}
              </ul>
              {anciens.includes(x.cle) && <p className="alerte">{COMPARER.ancien}</p>}
              <div className="prix-ligne">
                <div className="champ">
                  <label htmlFor={`${x.cle}.prix`}>{COMPARER.prix}</label>
                  <input id={`${x.cle}.prix`} name={`${x.cle}.prix`} defaultValue={releves[x.cle]?.prix} maxLength={PRIX_MAX} placeholder={COMPARER.exemple} autoComplete="off" aria-invalid={faute(`${x.cle}.prix`)} />
                </div>
                <div className="champ">
                  <label htmlFor={`${x.cle}.le`}>{COMPARER.le}</label>
                  <input id={`${x.cle}.le`} name={`${x.cle}.le`} type="date" max={aujourdhui} defaultValue={releves[x.cle]?.le} aria-invalid={faute(`${x.cle}.le`)} />
                </div>
              </div>
              <a href={x.site} target="_blank" rel="noreferrer" className="lien-fort">{COMPARER.voir(x.nom)}</a>
            </fieldset>
          ))}
        </section>
      ))}
      <div className="pied-editeur">
        <div role="alert" className="flex-auto">{etat.fautes && <p className="alerte">{COMPARER.faute}</p>}</div>
        <p role="status">{etat.fait ? COMPARER.enregistre : ""}</p>
        <button className="bouton-plein" disabled={enCours}>{COMPARER.enregistrer}</button>
      </div>
    </form>
  );
}
