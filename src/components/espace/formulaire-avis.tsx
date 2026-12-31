"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/icone";
import { AVIS_CLIENT } from "@/content/avis";
import { envoyerAvis, type SaisieAvis } from "@/lib/avis/actions";
import { AVIS_MAX } from "@/lib/avis/regles";
import { occuper } from "./occuper";
import { attendreResultat, oublierResultat } from "./resultat";

const saisie = "mt-2 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-lg aria-invalid:border-aube";

export function FormulaireAvis({ depart }: { depart: SaisieAvis }) {
  const [etat, envoyer, enCours] = useActionState(envoyerAvis, {});
  const [coche, setCoche] = useState(false);
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (!etat.champ) return;
    oublierResultat();
    formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [etat]);
  const valeurs = etat.saisie ?? depart;
  const lien = (champ: typeof etat.champ) => ({ "aria-invalid": etat.champ === champ, "aria-describedby": etat.champ === champ ? "erreur-avis" : undefined });
  return (
    <form ref={formulaire} key={JSON.stringify(etat.saisie)} action={envoyer} onSubmit={attendreResultat} noValidate className="grid gap-5">
      <label className="font-semibold">
        {AVIS_CLIENT.avis}
        <textarea name="texte" required rows={6} maxLength={AVIS_MAX} defaultValue={valeurs.texte} {...lien("texte")} className={`${saisie} py-3 font-normal`} />
      </label>
      <label className="font-semibold">
        {AVIS_CLIENT.auteur}
        <input name="auteur" required autoComplete="name" maxLength={80} defaultValue={valeurs.auteur} {...lien("auteur")} className={`${saisie} h-14 font-normal`} />
      </label>
      <label className="font-semibold">
        {AVIS_CLIENT.fonction}
        <input name="fonction" autoComplete="organization" maxLength={100} defaultValue={valeurs.fonction} className={`${saisie} h-14 font-normal`} />
      </label>
      <label className="flex cursor-pointer items-start gap-3 text-lg">
        <input type="checkbox" name="accord" value="oui" required defaultChecked={coche} onChange={(e) => setCoche(e.target.checked)} {...lien("accord")} className="mt-1 size-6 shrink-0 accent-aube" />
        {AVIS_CLIENT.accord}
      </label>
      {etat.champ && <p id="erreur-avis" role="alert" className="text-lg font-semibold text-halo">{AVIS_CLIENT.erreurs[etat.champ]}</p>}
      <button className="bouton-plein w-full sm:ml-auto sm:w-auto" {...occuper(enCours)}>
        <Icone nom="envoyer" />
        {enCours ? AVIS_CLIENT.attente : AVIS_CLIENT.envoyer}
      </button>
    </form>
  );
}
