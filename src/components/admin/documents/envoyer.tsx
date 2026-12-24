"use client";

import { useState, useSyncExternalStore } from "react";
import { DOCUMENT } from "@/content/admin/documents";
import { Icone } from "../icone";

const jamais = () => () => {};
const peutPartager = () => Boolean(navigator.canShare?.({ files: [new File([""], "essai.pdf", { type: "application/pdf" })] }));

/** Ouvre le partage du téléphone (WhatsApp, Gmail…) avec le PDF en pièce jointe. Sans partage possible, seul « Voir le PDF » reste. */
export function Envoyer({ id, nom }: { id: number; nom: string }) {
  const possible = useSyncExternalStore(jamais, peutPartager, () => false);
  const [etat, setEtat] = useState<"" | "attente" | "rate">("");
  if (!possible) return null;
  const partager = async () => {
    setEtat("attente");
    try {
      const reponse = await fetch(`/document-pdf/${id}`);
      if (!reponse.ok) throw new Error(String(reponse.status));
      await navigator.share({ title: nom, files: [new File([await reponse.blob()], `${nom}.pdf`, { type: "application/pdf" })] });
      setEtat("");
    } catch (erreur) {
      // Fermer le partage sans rien choisir n'est pas une panne.
      setEtat(erreur instanceof DOMException && erreur.name === "AbortError" ? "" : "rate");
    }
  };
  return (
    <>
      <button type="button" className="bouton-plein" onClick={partager} disabled={etat === "attente"}>
        <Icone nom="envoyer" />
        {DOCUMENT.envoyer}
      </button>
      {etat === "rate" && <p role="alert" className="alerte w-full">{DOCUMENT.envoiRate}</p>}
    </>
  );
}
