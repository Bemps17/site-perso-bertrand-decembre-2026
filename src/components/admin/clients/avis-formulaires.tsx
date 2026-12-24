"use client";

import { useActionState } from "react";
import { ADMIN_AVIS } from "@/content/avis";
import { FONDS, type Fond } from "@/lib/avis/regles";
import { Icone } from "../icone";
import { montrerLogo, publierAvis } from "./avis-actions";
import { BoutonEnvoi } from "./bouton";

export function Publier({ client, version }: { client: number; version: string }) {
  const [etat, publier] = useActionState(() => publierAvis(client, version), {});
  return (
    <form action={publier} className="justify-self-end">
      {etat.perime && <p role="alert" className="alerte mb-3">{ADMIN_AVIS.perime}</p>}
      <BoutonEnvoi className="bouton-plein">
        <Icone nom="valide" />
        {ADMIN_AVIS.publier}
      </BoutonEnvoi>
    </form>
  );
}

const { logo } = ADMIN_AVIS;

export function ChoixDuLogo({ client, fichiers, fond, pose }: { client: number; fichiers: { id: number; nom: string }[]; fond: Fond; pose: boolean }) {
  const [etat, envoyer] = useActionState(montrerLogo.bind(null, client), {});
  return (
    <form action={envoyer} className="grid gap-4">
      {fichiers.length > 0 && (
        <div className="champ">
          <label htmlFor="fichier">{logo.choisir}</label>
          <select id="fichier" name="fichier" defaultValue={pose ? "" : fichiers[0]?.id}>
            {pose && <option value="">{logo.garder}</option>}
            {fichiers.map((f) => (
              <option key={f.id} value={f.id}>{f.nom}</option>
            ))}
          </select>
        </div>
      )}
      <fieldset className="choix">
        <legend className="mb-2 font-semibold">{logo.fond}</legend>
        {FONDS.map((f) => (
          <label key={f}>
            <input type="radio" name="fond" value={f} defaultChecked={f === fond} />
            {logo.fonds[f]}
          </label>
        ))}
      </fieldset>
      {etat.erreur && <p role="alert" className="alerte">{etat.erreur}</p>}
      <BoutonEnvoi className={`${pose ? "bouton-verre" : "bouton-plein"} justify-self-end`}>{pose ? logo.changer : logo.poser}</BoutonEnvoi>
    </form>
  );
}
