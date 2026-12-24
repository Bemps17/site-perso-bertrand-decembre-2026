"use client";

import { Download, Plus, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { ECHANGES, REFUS_FICHIER } from "@/content/espace";
import type { Envoi } from "@/lib/espace/echanges";
import { ACCEPTES, lireFichier } from "@/lib/espace/regles";
import type { Cote } from "./conversation";

export type FichierAffiche = { id: number; duClient: boolean; nom: string; taille: string; le: string };
type Actions = { preparer: (nom: string, taille: number) => Promise<Envoi>; confirmer: (id: number) => Promise<boolean>; retirer: (id: number) => Promise<void> };

export function Fichiers({ fichiers, cote, adresse, actions }: { fichiers: FichierAffiche[]; cote: Cote; adresse: string; actions: Actions }) {
  const [enCours, setEnCours] = useState("");
  const [refus, setRefus] = useState<string[]>([]);
  const [aRetirer, setARetirer] = useState<number>();
  const choix = useRef<HTMLInputElement>(null);
  const routeur = useRouter();

  /** Le fichier part droit vers le stockage privé : le site ne fait que donner et vérifier l'autorisation. */
  async function envoyerUn(f: File): Promise<keyof typeof REFUS_FICHIER | undefined> {
    const lu = lireFichier(f.name, f.size);
    if (!lu.ok) return lu.raison;
    try {
      const envoi = await actions.preparer(f.name, f.size);
      if (!envoi.ok) return envoi.raison;
      const reponse = await fetch(envoi.adresse, { method: "PUT", headers: { "Content-Type": envoi.type }, body: f });
      return reponse.ok && (await actions.confirmer(envoi.id)) ? undefined : "echec";
    } catch {
      return "echec";
    }
  }

  async function envoyer(liste: File[]) {
    setRefus([]);
    for (const f of liste) {
      setEnCours(f.name);
      const raison = await envoyerUn(f);
      if (raison) setRefus((r) => [...r, `${f.name} : ${REFUS_FICHIER[raison]}`]);
    }
    setEnCours("");
    if (choix.current) choix.current.value = "";
    routeur.refresh();
  }

  async function retirer(id: number) {
    setARetirer(undefined);
    await actions.retirer(id);
    routeur.refresh();
  }

  return (
    <>
      {fichiers.length === 0 ? (
        <p className="text-lg text-brume">{ECHANGES.fichiersVide[cote]}</p>
      ) : (
        <ul className="fichiers">
          {fichiers.map((f) => {
            const amoi = f.duClient === (cote === "client");
            return (
              <li key={f.id}>
                <a href={`${adresse}/${f.id}`} aria-label={ECHANGES.telecharger(f.nom)} download>
                  <Download aria-hidden="true" className="size-5 shrink-0 text-aube" />
                  <span className="min-w-0">
                    <span className="block font-semibold [overflow-wrap:anywhere]">{f.nom}</span>
                    <span className="block text-brume">{[f.taille, f.le, !amoi && ECHANGES.recu[cote]].filter(Boolean).join(" · ")}</span>
                  </span>
                </a>
                {(amoi || cote === "moi") && (
                  <button type="button" aria-label={ECHANGES.retirer(f.nom)} aria-expanded={aRetirer === f.id} onClick={() => setARetirer(aRetirer === f.id ? undefined : f.id)}>
                    <Trash2 aria-hidden="true" className="size-5" />
                  </button>
                )}
                {aRetirer === f.id && (
                  <div className="col-span-2 flex flex-wrap items-center justify-end gap-3 pb-3">
                    <p className="font-semibold">{ECHANGES.retirerSur}</p>
                    <button type="button" className="bouton-verre" onClick={() => setARetirer(undefined)}>{ECHANGES.non}</button>
                    <button type="button" className="bouton-verre text-halo" onClick={() => retirer(f.id)}>{ECHANGES.oui}</button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}
      <div className="flex flex-wrap items-center justify-end gap-x-6 gap-y-3 md:justify-between">
        <p className="text-brume">{ECHANGES.fichiersAide}</p>
        <label className="bouton-verre envoi-fichier" aria-disabled={enCours !== ""}>
          <Plus aria-hidden="true" className="size-5" />
          {ECHANGES.ajouter}
          <input ref={choix} type="file" multiple accept={ACCEPTES} disabled={enCours !== ""} onChange={(e) => envoyer([...(e.target.files ?? [])])} className="sr-only" />
        </label>
      </div>
      <div role="status">
        {enCours && <p className="font-semibold">{ECHANGES.envoi(enCours)}</p>}
        {refus.map((r) => (
          <p key={r} className="font-semibold text-halo [overflow-wrap:anywhere]">{r}</p>
        ))}
      </div>
    </>
  );
}
