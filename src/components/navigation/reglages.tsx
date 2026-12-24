"use client";

import { InterrupteurMode } from "@/components/ui/interrupteur";
import { navigation } from "@/content/site";
import { basculerEffets, choisirMenu, useEffetsLegers, useMenuHologramme } from "@/lib/mode";

/** Les réglages, dans les trois points. Le mode clair n'y est que sur téléphone : sur ordinateur, il est dans la barre. */
export function Reglages() {
  const legers = useEffetsLegers();
  return (
    <div role="group" aria-label={navigation.reglages} className="reglages">
      <div className="lg:hidden">
        <InterrupteurMode libelle />
      </div>
      <button type="button" role="switch" aria-checked={legers} onClick={basculerEffets} className="interrupteur">
        <span className="bascule" aria-hidden="true">
          <i />
        </span>
        {navigation.effetsLegers}
      </button>
      {process.env.COMPTEUR === "oui" && <EssaiMenu />}
    </div>
  );
}

/** Sur les aperçus seulement, le temps que Bertrand choisisse entre les deux menus. À retirer ensuite. */
function EssaiMenu() {
  const hologramme = useMenuHologramme();
  return (
    <div className="essai-menu">
      {(["Néons", "Hologramme"] as const).map((nom, i) => (
        <button key={nom} type="button" aria-pressed={hologramme === (i === 1)} onClick={() => choisirMenu(i === 1)}>
          {nom}
        </button>
      ))}
    </div>
  );
}
