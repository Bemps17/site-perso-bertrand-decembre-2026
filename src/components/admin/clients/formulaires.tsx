"use client";

import { Link } from "@payloadcms/ui";
import { useActionState, useEffect, useRef, type InputHTMLAttributes } from "react";
import { FICHE, IMPORT, METIER } from "@/content/admin/clients";
import type { Client } from "@/lib/clients/fiches";
import type { ChampFiche } from "@/lib/clients/regles";
import { METIERS } from "@/lib/clients/valeurs";
import { numeroLisible } from "@/lib/contact/affichage";
import { Icone } from "../icone";
import { enregistrerFiche, importerFichier } from "./actions";
import { BoutonEnvoi } from "./bouton";

const SAISIES: [ChampFiche, InputHTMLAttributes<HTMLInputElement>][] = [
  ["nom", { required: true, maxLength: 160 }],
  ["telephone", { type: "tel", inputMode: "tel" }],
  ["email", { type: "email", inputMode: "email", autoCapitalize: "none" }],
  ["interlocuteur", { maxLength: 120 }],
  ["ville", { maxLength: 100 }],
  ["codePostal", { inputMode: "numeric", maxLength: 6 }],
  ["adresse", { maxLength: 200 }],
  ["site", { inputMode: "url", autoCapitalize: "none", maxLength: 300 }],
  ["siret", { inputMode: "numeric", maxLength: 20 }],
];

export function FormulaireFiche({ client }: { client?: Client }) {
  const [etat, envoyer] = useActionState(enregistrerFiche, {});
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (etat.erreurs || etat.double) formulaire.current?.querySelector<HTMLElement>('[aria-invalid="true"], [role="alert"]')?.focus();
  }, [etat]);
  const depart = (c: ChampFiche) => etat.saisie?.[c] ?? (c === "telephone" && client?.telephone ? numeroLisible(client.telephone) : client?.[c]) ?? "";

  return (
    <>
      <h1 className="titre-ecran">{client ? FICHE.modifier : FICHE.nouvelle}</h1>
      <form ref={formulaire} key={JSON.stringify(etat.saisie)} action={envoyer} noValidate className="formulaire-fiche">
        {client && <input type="hidden" name="id" value={client.id} />}
        {etat.double && (
          <p role="alert" tabIndex={-1} className="alerte pleine-largeur">
            {FICHE.double}{" "}
            <Link href={`/admin/clients/${etat.double.id}`} className="lien-fort" prefetch={false}>{etat.double.nom}</Link>
          </p>
        )}
        {SAISIES.map(([nom, reglages]) => {
          const erreur = etat.erreurs?.[nom];
          return (
            <div key={nom} className="champ">
              <label htmlFor={nom}>{FICHE.champs[nom]}</label>
              <input id={nom} name={nom} defaultValue={depart(nom)} autoComplete="off" aria-invalid={erreur ? true : undefined} aria-describedby={erreur && `${nom}-erreur`} {...reglages} />
              {erreur && <p id={`${nom}-erreur`} className="alerte">{erreur}</p>}
            </div>
          );
        })}
        <div className="champ">
          <label htmlFor="metier">{FICHE.champs.metier}</label>
          <select id="metier" name="metier" defaultValue={depart("metier")}>
            <option value="">{FICHE.champs.metierVide}</option>
            {METIERS.map((m) => (
              <option key={m} value={m}>{METIER[m]}</option>
            ))}
          </select>
        </div>
        <div className="champ pleine-largeur">
          <label htmlFor="notes">{FICHE.champs.notes}</label>
          <textarea id="notes" name="notes" rows={4} maxLength={5000} defaultValue={depart("notes")} />
        </div>
        <div className="pleine-largeur flex flex-wrap justify-end gap-3">
          <Link href={client ? `/admin/clients/${client.id}` : "/admin/clients"} className="bouton-verre" prefetch={false}>{FICHE.annuler}</Link>
          <BoutonEnvoi className="bouton-plein">{client ? FICHE.enregistrer : FICHE.creer}</BoutonEnvoi>
        </div>
      </form>
    </>
  );
}

export function FormulaireImport() {
  const [etat, envoyer] = useActionState(importerFichier, {});
  return (
    <>
      <h1 className="titre-ecran">{IMPORT.titre}</h1>
      <p className="mt-4 max-w-[60ch] text-lg">{IMPORT.intro}</p>
      <p className="mt-2 max-w-[60ch] text-brume">{IMPORT.colonnes}</p>
      <p className="mt-2 max-w-[60ch] text-brume">{IMPORT.regle}</p>
      <form action={envoyer} className="mt-6 grid max-w-xl gap-4">
        <div className="champ">
          <label htmlFor="fichier">{IMPORT.fichier}</label>
          <input id="fichier" name="fichier" type="file" accept=".csv,text/csv,text/plain" required />
        </div>
        <BoutonEnvoi className="bouton-plein justify-self-end">
          <Icone nom="importer" />
          {IMPORT.bouton}
        </BoutonEnvoi>
      </form>
      <div aria-live="polite" className="mt-6 max-w-[60ch]">
        {etat.erreur && <p className="alerte">{etat.erreur}</p>}
        {etat.bilan && (
          <>
            <p className="text-lg font-semibold">{etat.bilan}</p>
            <Link href="/admin/clients?onglet=prospects" className="lien-fort" prefetch={false}>{IMPORT.voir}</Link>
          </>
        )}
        {etat.fausses && etat.fausses.length > 0 && (
          <>
            <p className="alerte mt-3">{IMPORT.lignesFausses}</p>
            <ul>
              {etat.fausses.map((l) => (
                <li key={l.numero}>Ligne {l.numero} : {l.texte}</li>
              ))}
            </ul>
          </>
        )}
      </div>
    </>
  );
}
