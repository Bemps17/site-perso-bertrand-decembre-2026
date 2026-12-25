"use client";

import { useActionState } from "react";
import { CLE_POSTHOG as CLE } from "@/content/admin/visites";
import { ChampSecret } from "../champs-acces";
import { BoutonEnvoi } from "../clients/bouton";
import { Icone } from "../icone";
import { effacerCle, enregistrerCle } from "./actions";

export function Cle({ presente }: { presente: boolean }) {
  const [etat, envoyer] = useActionState(enregistrerCle, {});
  const saisie = (
    <form action={envoyer} className="grid max-w-xl gap-4">
      <p className="text-lg text-brume">{CLE.intro}</p>
      <ol className="list-decimal pl-5 text-lg">{CLE.etapes.map((e) => <li key={e} className="py-1">{e}</li>)}</ol>
      <a href={CLE.lien.href} target="_blank" rel="noreferrer" className="lien-fort">{CLE.lien.texte}</a>
      <ChampSecret libelle={CLE.champ} name="cle" autoComplete="off" placeholder="phx_…" aide={CLE.aide} erreur={etat.erreur} />
      <BoutonEnvoi className={`justify-self-end ${presente ? "bouton-verre" : "bouton-plein"}`}>{CLE.enregistrer}</BoutonEnvoi>
    </form>
  );
  return (
    <section className="bloc">
      <h2>{CLE.titre}</h2>
      {presente ? (
        <>
          <p className="flex items-center gap-2 text-lg"><Icone nom="valide" className="size-5 text-aube" />{CLE.presente}</p>
          <details>
            <summary className="lien-fort cursor-pointer">{CLE.remplacer}</summary>
            <div className="mt-3">{saisie}</div>
          </details>
          <form action={effacerCle}><BoutonEnvoi className="bouton-verre bouton-court"><Icone nom="supprimer" />{CLE.effacer}</BoutonEnvoi></form>
        </>
      ) : saisie}
    </section>
  );
}
