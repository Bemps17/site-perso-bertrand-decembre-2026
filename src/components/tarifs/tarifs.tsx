"use client";

import { useId, useState, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import type { Tarif, Tarifs as Donnees, TypeOffre } from "@/content/tarifs";
import type { Emplacement } from "@/lib/contact/valeurs";
import { mesurer } from "@/lib/mesure";

type Props = { tarifs: Donnees; emplacement: Emplacement; pour?: TypeOffre; children: ReactNode };

/**
 * Les prix ne s'affichent qu'après un clic, sans rien demander.
 * `pour` : les prix d'une seule offre, options comprises. `children` : les portes de contact.
 */
export function Tarifs({ tarifs, emplacement, pour, children }: Props) {
  const id = useId();
  const [ouvert, setOuvert] = useState(false);
  const options = tarifs.options.filter((t) => t.pour === pour);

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
        <Icone nom={ouvert ? "fermer" : "tarifs"} />
        {ouvert ? tarifs.fermer : tarifs.bouton}
      </button>
      <div id={id} hidden={!ouvert}>
        <Prix liste={tarifs.liste.filter((t) => !pour || t.pour === pour)} />
        {options.length > 0 && (
          <>
            <h3 className="mt-8 font-semibold">{tarifs.titreOptions}</h3>
            <Prix liste={options} />
          </>
        )}
        {!pour && <p className="mt-4">{tarifs.resumeOptions}</p>}
        <p className="mt-3 text-base text-brume">
          {(!pour || pour === "site" || pour === "appli") && tarifs.aPart} {(!pour || pour === "identite") && tarifs.aPartIdentite} {tarifs.tva}
        </p>
        <div className="mt-6">{children}</div>
      </div>
    </>
  );
}

function Prix({ liste }: { liste: readonly Tarif[] }) {
  return (
    <dl className="mt-4 divide-y divide-white/10">
      {liste.map((t) => (
        <div key={t.nom} className="flex items-baseline justify-between gap-6 py-3">
          <dt>{t.nom}</dt>
          <dd className="shrink-0 text-xl font-semibold tabular-nums">{t.prix}</dd>
        </div>
      ))}
    </dl>
  );
}
