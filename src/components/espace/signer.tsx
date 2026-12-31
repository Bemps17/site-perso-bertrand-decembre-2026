"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/icone";
import { SIGNER } from "@/content/espace";
import { signerDevis } from "@/lib/espace/actions";
import { occuper } from "./occuper";
import { attendreResultat, oublierResultat } from "./resultat";

export function FormulaireSignature({ id, accord }: { id: number; accord: string }) {
  const [etat, envoyer, enCours] = useActionState(signerDevis.bind(null, id), {});
  const [coche, setCoche] = useState(false);
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!etat.erreur) return;
    oublierResultat();
    formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [etat]);
  return (
    <form ref={formulaire} action={envoyer} onSubmit={attendreResultat} noValidate className="mt-6 grid gap-6">
      <div>
        <label htmlFor="nom" className="text-xl font-semibold">{SIGNER.nom}</label>
        <input
          key={etat.nom}
          id="nom"
          name="nom"
          required
          autoComplete="name"
          maxLength={120}
          defaultValue={etat.nom}
          aria-invalid={etat.champ === "nom"}
          aria-describedby={etat.erreur && "erreur"}
          className="mt-2 h-14 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-xl aria-invalid:border-aube"
        />
      </div>
      <label className="group flex cursor-pointer items-start gap-3 text-lg">
        <input type="checkbox" name="accord" value="oui" required defaultChecked={coche} onChange={(e) => setCoche(e.target.checked)} aria-invalid={etat.champ === "accord"} aria-describedby={etat.erreur && "erreur"} className="mt-1 size-6 shrink-0 accent-aube" />
        {accord}
      </label>
      {etat.erreur && <p id="erreur" role="alert" className="text-lg font-semibold text-halo">{etat.erreur}</p>}
      <button className="bouton-plein w-full sm:ml-auto sm:w-auto" {...occuper(enCours)}>
        <Icone nom="signer" />
        {enCours ? SIGNER.attente : SIGNER.bouton}
      </button>
      <p className="text-brume">{SIGNER.garde}</p>
    </form>
  );
}
