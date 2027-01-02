"use client";

import { useState } from "react";
import { EXPORT } from "@/content/besoins/export";
import { Icone } from "../icone";

/** Le texte est déjà dans la page : la copie marche aussi sur iPhone, qui la refuse après une attente. */
export function CopierPourClaude({ texte }: { texte: string }) {
  const [etat, setEtat] = useState<boolean>();
  return (
    <>
      <button type="button" className="bouton-verre" onClick={() => navigator.clipboard.writeText(texte).then(() => setEtat(true), () => setEtat(false))}>
        <Icone nom={etat ? "valide" : "ia"} />
        {EXPORT.copier}
      </button>
      <span role="status" className="self-center text-brume empty:hidden">{etat === undefined ? "" : etat ? EXPORT.copie : EXPORT.rate}</span>
    </>
  );
}
