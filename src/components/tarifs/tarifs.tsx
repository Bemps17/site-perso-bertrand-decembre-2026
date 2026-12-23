"use client";

import { useId, useState, type ReactNode } from "react";
import { tarifs } from "@/content/tarifs";
import type { Emplacement } from "@/lib/contact/valeurs";
import { mesurer } from "@/lib/mesure";

/** Les prix ne s'affichent qu'après un clic, sans rien demander. `children` : les portes de contact. */
export function Tarifs({ emplacement, children }: { emplacement: Emplacement; children: ReactNode }) {
  const id = useId();
  const [ouvert, setOuvert] = useState(false);

  return (
    <>
      <button
        type="button"
        aria-expanded={ouvert}
        aria-controls={id}
        className="bouton-verre mt-5"
        onClick={() => {
          if (!ouvert) mesurer("tarifs_ouverts", { emplacement });
          setOuvert(!ouvert);
        }}
      >
        {ouvert ? tarifs.fermer : tarifs.bouton}
      </button>
      <div id={id} hidden={!ouvert}>
        <dl className="mt-6 divide-y divide-white/10">
          {tarifs.liste.map((t) => (
            <div key={t.nom} className="flex items-baseline justify-between gap-6 py-3">
              <dt>{t.nom}</dt>
              <dd className="shrink-0 text-xl font-semibold tabular-nums">{t.prix}</dd>
            </div>
          ))}
        </dl>
        <p className="mt-4">{tarifs.options}</p>
        <p className="mt-3 text-base text-brume">
          {tarifs.aPart} {tarifs.tva}
        </p>
        <div className="mt-6">{children}</div>
      </div>
    </>
  );
}
