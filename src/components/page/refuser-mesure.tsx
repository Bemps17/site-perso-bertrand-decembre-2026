"use client";

import { useState, useSyncExternalStore } from "react";
import { refusMesure } from "@/content/legal/refus";
import { choisirRefus, estRefusee, suivreRefus } from "@/lib/mesure/refus";

export function RefuserMesure() {
  const refusee = useSyncExternalStore(suivreRefus, estRefusee, () => false);
  const [echec, setEchec] = useState(false);
  return (
    <div className="mt-5 grid justify-items-start gap-3">
      <button type="button" className="bouton-verre" onClick={() => setEchec(!choisirRefus(!refusee))}>
        {refusee ? refusMesure.accepter : refusMesure.refuser}
      </button>
      <p aria-live="polite" className="text-lg text-brume">{echec ? refusMesure.echec : refusee && refusMesure.fait}</p>
    </div>
  );
}
