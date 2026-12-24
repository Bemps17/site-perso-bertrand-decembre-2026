"use client";

import { Car, Croissant, Leaf, Scissors } from "lucide-react";
import type { CSSProperties } from "react";
import type { Metier } from "./textes";

const DESSINS = { boulangerie: Croissant, paysagiste: Leaf, coiffure: Scissors, garage: Car } as const;

/** Un site miniature qui change de peau et de disposition selon le métier. Décoratif : le métier choisi est dit par les boutons. */
export function Vitrine({ metier }: { metier: Metier }) {
  const Dessin = DESSINS[metier.cle];
  const style = { "--m-couleur": metier.couleur, "--m-fond": metier.fond, "--m-encre": metier.encre } as CSSProperties;
  return (
    <div className="p-vitrine" data-metier={metier.cle} style={style} aria-hidden="true">
      <div className="p-v-barre">
        <i /> <i /> <i />
      </div>
      <div className="p-v-page">
        <div className="p-v-image">
          <Dessin key={metier.cle} strokeWidth={1.4} />
        </div>
        <div className="p-v-texte">
          <b key={metier.cle}>{metier.titre}</b>
          <span className="p-v-bouton">{metier.bouton}</span>
        </div>
        {metier.modules.map((m, i) => (
          <div key={i} className="p-v-module" style={{ "--i": i } as CSSProperties}>
            <span key={m}>{m}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
