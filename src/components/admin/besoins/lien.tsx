"use client";

import { useActionState } from "react";
import { LIEN } from "@/content/admin/besoins";
import { Partager } from "../clients/partager";
import { Icone } from "../icone";
import { creerLien } from "./actions";

/** Le lien secret n'existe que dans cette page : la quitter oblige à en créer un autre. */
export function EnvoiDuLien({ besoin, telephone, email, nouveau }: { besoin: number; telephone: string | null; email: string | null; nouveau: boolean }) {
  const [etat, creer, enCours] = useActionState<{ lien?: string; rate?: true }>(async () => {
    const jeton = await creerLien(besoin);
    return jeton ? { lien: `${window.location.origin}/espace/besoins/${jeton}` } : { rate: true };
  }, {});
  if (etat.lien) return <Partager lien={etat.lien} aide={LIEN.pret} objet={LIEN.objet} message={LIEN.message(etat.lien)} telephone={telephone} email={email} />;
  return (
    <form action={creer}>
      {nouveau && <p className="mb-3 max-w-[50ch] text-brume">{LIEN.nouveauAide}</p>}
      <button className={nouveau ? "bouton-verre" : "bouton-plein"} disabled={enCours} aria-busy={enCours}>
        <Icone nom="envoyer" />
        {nouveau ? LIEN.nouveau : LIEN.creer}
      </button>
      <p role="alert" className="text-halo">{etat.rate ? LIEN.fautes : ""}</p>
    </form>
  );
}
