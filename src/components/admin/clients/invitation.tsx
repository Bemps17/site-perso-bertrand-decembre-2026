"use client";

import { useActionState } from "react";
import { ADMIN_ESPACE } from "@/content/espace";
import { Icone } from "../icone";
import { inviterClient } from "./espace-actions";
import { Partager } from "./partager";

/** Le lien secret n'existe que dans cette page : la quitter oblige à en créer un autre. */
export function Invitation({ client, telephone, email, nouveau }: { client: number; telephone: string | null; email: string | null; nouveau: boolean }) {
  const [lien, creer, enCours] = useActionState(async () => `${window.location.origin}/espace/invitation/${(await inviterClient(client)).jeton}`, "");
  if (lien) return <Partager lien={lien} aide={ADMIN_ESPACE.lien} objet={ADMIN_ESPACE.objet} message={ADMIN_ESPACE.message(lien)} telephone={telephone} email={email} />;
  return (
    <form action={creer}>
      {nouveau && <p className="mb-3 max-w-[50ch] text-brume">{ADMIN_ESPACE.nouveauAide}</p>}
      <button className={nouveau ? "bouton-verre" : "bouton-plein"} disabled={enCours} aria-busy={enCours}>
        <Icone nom="envoyer" />
        {nouveau ? ADMIN_ESPACE.nouveauLien : ADMIN_ESPACE.creerLien}
      </button>
    </form>
  );
}
