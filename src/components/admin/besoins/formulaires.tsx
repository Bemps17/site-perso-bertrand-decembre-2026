"use client";

import { useState, useTransition, type FormEvent } from "react";
import { PRIX, PROPOSITION } from "@/content/admin/besoins";
import { CODES, fiche, type CodePrix } from "@/lib/besoins/prix";
import { EXPLICATION_MAX, NOM_MAX, type Proposition } from "@/lib/besoins/proposition";
import type { Catalogue } from "@/lib/besoins/valeurs";
import { enregistrerPrix, enregistrerProposition, type EtatPrix, type EtatProposition } from "./actions";

const enEuros = (centimes: number | null) => (centimes === null ? "" : (centimes / 100).toFixed(centimes % 100 ? 2 : 0).replace(".", ","));

/** Envoi sans l'attribut `action` : React viderait les champs, même en cas de faute. */
function useEnvoi<E extends object>(vide: E) {
  const [etat, setEtat] = useState<E>(vide);
  const [enCours, demarrer] = useTransition();
  return { etat, enCours, oublier: () => setEtat(vide), envoyer: (travail: () => Promise<E>) => demarrer(async () => setEtat(await travail())) };
}

export function EditeurProposition({ id, proposition, titres }: { id: number; proposition: Proposition; titres: string[] }) {
  const { etat, enCours, oublier, envoyer } = useEnvoi<EtatProposition>({});
  function soumettre(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const bouton = (e.nativeEvent as SubmitEvent).submitter as HTMLButtonElement | null;
    const champs = new FormData(e.currentTarget);
    envoyer(() => enregistrerProposition(id, champs, bouton?.value === "valider"));
  }
  const faute = (champ: string) => etat.champ === champ && etat.faute && etat.faute !== "change" ? PROPOSITION.fautes[etat.faute] : undefined;
  return (
    <form onSubmit={soumettre} onChange={oublier} className="grid gap-8" noValidate>
      {proposition.projets.map((p, i) => (
        <fieldset key={i} className="cocher">
          {titres[i] && <legend>{titres[i]}</legend>}
          <label className="confiance">
            <input type="checkbox" name={`${i}.garde`} defaultChecked={p.garde} />
            {PROPOSITION.garder}
          </label>
          <div className="champ">
            <label htmlFor={`${i}.nom`}>{PROPOSITION.nom}</label>
            <input id={`${i}.nom`} name={`${i}.nom`} defaultValue={p.nom} maxLength={NOM_MAX} autoComplete="off" aria-invalid={Boolean(faute(`${i}.nom`))} aria-describedby={`${i}.nom-aide`} />
            <p id={`${i}.nom-aide`} className="alerte">{faute(`${i}.nom`)}</p>
          </div>
          <div className="champ">
            <label htmlFor={`${i}.prix`}>{PROPOSITION.prix}</label>
            <input id={`${i}.prix`} name={`${i}.prix`} defaultValue={enEuros(p.prix)} inputMode="decimal" autoComplete="off" aria-invalid={Boolean(faute(`${i}.prix`))} aria-describedby={`${i}.prix-aide`} />
            <p id={`${i}.prix-aide`} className={faute(`${i}.prix`) ? "alerte" : "text-brume"}>{faute(`${i}.prix`) ?? PROPOSITION.prixAide}</p>
          </div>
          <div className="champ">
            <label htmlFor={`${i}.texte`}>{PROPOSITION.texte}</label>
            <textarea id={`${i}.texte`} name={`${i}.texte`} defaultValue={p.texte} rows={6} maxLength={EXPLICATION_MAX} />
          </div>
        </fieldset>
      ))}
      <div role="alert">{etat.faute && <p className="alerte text-lg">{etat.faute === "change" ? PROPOSITION.change : PROPOSITION.fautes[etat.faute]}</p>}</div>
      <p role="status" className="text-brume empty:hidden">{etat.fait ? PROPOSITION.enregistree : ""}</p>
      <div className="flex flex-wrap justify-end gap-3">
        <button className="bouton-verre" disabled={enCours}>{PROPOSITION.enregistrer}</button>
        <button className="bouton-plein" value="valider" disabled={enCours}>{PROPOSITION.valider}</button>
      </div>
    </form>
  );
}

export function EditeurPrix({ catalogue, anciens, aujourdhui }: { catalogue: Catalogue; anciens: CodePrix[]; aujourdhui: string }) {
  const { etat, enCours, oublier, envoyer } = useEnvoi<EtatPrix>({});
  const champ = (nom: string, libelle: string, valeur: string, sorte: "montant" | "mot" | "jour" = "mot") => (
    <div className="champ">
      <label htmlFor={nom}>{libelle}</label>
      <input
        id={nom} name={nom} defaultValue={valeur} autoComplete="off" maxLength={200} aria-invalid={etat.fautes?.includes(nom) ?? false}
        {...(sorte === "montant" ? { inputMode: "decimal" as const } : sorte === "jour" ? { type: "date", max: aujourdhui } : {})}
      />
    </div>
  );
  return (
    <form
      className="grid max-w-[60rem]"
      noValidate
      onChange={oublier}
      onSubmit={(e) => {
        e.preventDefault();
        const champs = new FormData(e.currentTarget);
        envoyer(() => enregistrerPrix(champs));
      }}
    >
      {CODES.map((code) => {
        const f = fiche(catalogue, code);
        return (
          <section key={code} aria-labelledby={code} className="bloc">
            <h2 id={code}>{f.nom}</h2>
            {anciens.includes(code) && <p className="alerte">{PRIX.ancienLigne}</p>}
            {f.tarifs.length > 0 && (
              <fieldset className="cocher">
                <legend className="sr-only">{PRIX.tarif}</legend>
                <div className="prix-ligne">{f.tarifs.map((t, i) => <div key={i}>{champ(`${code}.tarif.${i}`, `${PRIX.tarif} : ${t.nom}${t.aPartirDe ? ", dès" : ""}`, enEuros(t.prix), "montant")}</div>)}</div>
              </fieldset>
            )}
            {f.couts.map((c, i) => {
              const nom = `${code}.cout.${i}`;
              return (
                <fieldset key={i} className="cocher">
                  <legend className="sr-only">{c.nom}</legend>
                  {(f.couts.length > 1 || c.nom !== f.outils) && code !== "DOMAINE" && <h3>{c.nom}</h3>}
                  <div className="prix-ligne">
                    {champ(`${nom}.premiere`, PRIX.premiere, enEuros(c.premiereAnnee), "montant")}
                    {champ(`${nom}.suivantes`, PRIX.suivantes, enEuros(c.suivantes), "montant")}
                    <div className="champ">
                      <label htmlFor={`${nom}.taxe`}>{PRIX.taxe}</label>
                      <select id={`${nom}.taxe`} name={`${nom}.taxe`} defaultValue={c.taxe ?? ""} aria-invalid={etat.fautes?.includes(`${nom}.taxe`) ?? false}>
                        <option value="">{PRIX.sansTaxe}</option>
                        <option>TTC</option>
                        <option>HT</option>
                      </select>
                    </div>
                  </div>
                  {champ(`${nom}.note`, PRIX.note, c.note)}
                </fieldset>
              );
            })}
            <div className="prix-ligne">
              {f.outils !== null && champ(`${code}.outils`, PRIX.outils, f.outils)}
              {champ(`${code}.releve`, PRIX.releve, f.releveLe, "jour")}
            </div>
          </section>
        );
      })}
      <section aria-labelledby="pack-titre" className="bloc">
        <h2 id="pack-titre">{catalogue.pack.nom}</h2>
        <p className="text-brume">{PRIX.packAide}</p>
        <ul className="liste-simple">{catalogue.pack.inclus.map((t) => <li key={t}>{t}</li>)}</ul>
        {champ("pack", PRIX.pack, enEuros(catalogue.pack.parMois), "montant")}
      </section>
      <section className="bloc">{champ("retouches", PRIX.retouches, enEuros(catalogue.retouches), "montant")}</section>
      <div className="pied-editeur">
        <div role="alert" className="flex-auto">{etat.fautes && <p className="alerte">{PRIX.faute}</p>}</div>
        <p role="status">{etat.fait ? PRIX.enregistre : ""}</p>
        <button className="bouton-plein" disabled={enCours}>{PRIX.enregistrer}</button>
      </div>
    </form>
  );
}
