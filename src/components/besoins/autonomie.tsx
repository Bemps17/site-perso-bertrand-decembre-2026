"use client";

import { useEffect, useRef, useState, type ComponentProps } from "react";
import { AUTONOMIE } from "@/content/besoins/autonomie";
import { QUESTIONNAIRE } from "@/content/besoins/questions";
import { Questionnaire } from "./questionnaire";

/** Le client, seul : trois écrans d'accueil à la première visite, puis les questions. */
export function Autonomie({ accueil, ...questionnaire }: { accueil: boolean } & Omit<ComponentProps<typeof Questionnaire>, "fin">) {
  const { tuto } = AUTONOMIE;
  const [ecran, setEcran] = useState(accueil ? 0 : tuto.length);
  const [direct, setDirect] = useState(false);
  const boite = useRef<HTMLDivElement>(null);
  const bouge = useRef(false);
  useEffect(() => {
    if (!bouge.current) return;
    window.scrollTo(0, 0);
    boite.current?.querySelector<HTMLElement>("h1")?.focus({ preventScroll: true });
  }, [ecran]);
  function aller(vers: number) {
    bouge.current = true;
    setEcran(vers);
  }

  return (
    <div ref={boite}>
      {ecran >= tuto.length ? (
        <Questionnaire {...questionnaire} fin={AUTONOMIE.finir} libreDabord={direct} />
      ) : (
        <section className="questionnaire" aria-label={AUTONOMIE.tutoNom}>
          <p className="text-brume">{AUTONOMIE.tutoRang(ecran + 1, tuto.length)}</p>
          <h1 tabIndex={-1}>{tuto[ecran]}</h1>
          <div className="questionnaire-bas">
            {ecran > 0 && <button type="button" className="bouton-verre" onClick={() => aller(ecran - 1)}>{QUESTIONNAIRE.retour}</button>}
            <button type="button" className="bouton-plein" onClick={() => aller(ecran + 1)}>{ecran === tuto.length - 1 ? AUTONOMIE.commencer : AUTONOMIE.suivant}</button>
          </div>
          {ecran < tuto.length - 1 && <button type="button" className="questionnaire-fin" onClick={() => aller(tuto.length)}>{AUTONOMIE.passer}</button>}
          <button
            type="button"
            className="questionnaire-fin"
            onClick={() => {
              setDirect(true);
              aller(tuto.length);
            }}
          >
            {AUTONOMIE.direct}
          </button>
        </section>
      )}
    </div>
  );
}
