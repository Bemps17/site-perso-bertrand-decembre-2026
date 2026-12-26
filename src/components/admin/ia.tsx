"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RELIER } from "@/content/ia";
import type { EtatIA } from "@/lib/ia/acces";
import { couperAccesIA, relierIA } from "./ia-actions";
import { Icone } from "./icone";
import { Copier } from "./securite";

const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

export function VotreIA({ etat }: { etat: EtatIA }) {
  const router = useRouter();
  const [acces, setAcces] = useState<{ adresse: string; cle: string }>();
  const [envoi, setEnvoi] = useState(false);
  const [message, setMessage] = useState("");

  async function faire(travail: () => Promise<void>) {
    setEnvoi(true);
    setMessage("");
    await travail().catch(() => setMessage(RELIER.panne));
    setEnvoi(false);
    router.refresh();
  }
  const relier = () => faire(async () => setAcces({ cle: await relierIA(), adresse: `${window.location.origin}/ia` }));
  const couper = () =>
    faire(async () => {
      await couperAccesIA();
      setAcces(undefined);
      setMessage(RELIER.coupe);
    });

  return (
    <section aria-labelledby="ia">
      <h2 id="ia">
        <Icone nom="ia" className="size-6 text-aube" />
        {RELIER.titre}
      </h2>
      <p className="text-brume">{RELIER.intro}</p>
      {acces && (
        <>
          <ol className="list-decimal pl-5">{RELIER.etapes.map((e) => <li key={e} className="py-1">{e}</li>)}</ol>
          <a href={RELIER.ouvrir.href} target="_blank" rel="noreferrer" className="lien-fort">{RELIER.ouvrir.texte}</a>
          {([[RELIER.adresse, acces.adresse], [RELIER.cle, acces.cle]] as const).map(([nom, valeur]) => (
            <div key={nom}>
              <h3>{nom}</h3>
              <div className="cle">
                <code>{valeur}</code>
                <Copier texte={valeur} libelle={RELIER.copier} className="lien-fort gap-2" />
              </div>
            </div>
          ))}
          <p className="text-brume">{RELIER.uneFois}</p>
        </>
      )}
      {etat && !acces && (
        <p>
          {RELIER.reliee(date.format(new Date(etat.depuis)))} {etat.vue ? RELIER.vue(date.format(new Date(etat.vue))) : RELIER.jamais}
        </p>
      )}
      <div className="acces-actions">
        {etat && <button type="button" className="bouton-verre" disabled={envoi} onClick={couper}>{RELIER.couper}</button>}
        {!acces && <button type="button" className={etat ? "bouton-verre" : "bouton-plein"} disabled={envoi} onClick={relier}>{etat ? RELIER.nouvelle : RELIER.relier}</button>}
      </div>
      {etat && !acces && <p className="text-brume">{RELIER.nouvelleAide}</p>}
      <p role="status">{message}</p>
    </section>
  );
}
