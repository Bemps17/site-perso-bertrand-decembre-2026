"use client";

import { usePathname, useRouter } from "next/navigation";
import { TeteCameleon } from "@/components/ui/cameleon";
import { Icone } from "@/components/ui/icone";
import { navigation } from "@/content/site";
import { basculerCameleon, basculerEffets, choisirMode, useCameleon, useEffetsLegers, useMode } from "@/lib/mode";

/** L'affichage, au choix du visiteur : clair ou sombre, la surprise du caméléon, des effets plus légers. */
export function Reglages({ onCameleon }: { onCameleon: () => void }) {
  const clair = useMode() === "clair";
  const cameleon = useCameleon();
  const legers = useEffetsLegers();
  const adresse = usePathname();
  const router = useRouter();

  function changerDePeau() {
    basculerCameleon();
    onCameleon();
    // La peau n'habille que l'arrivée : on y va.
    if (adresse === "/") scrollTo({ top: 0 });
    else router.push("/");
  }

  return (
    <div role="group" aria-label={navigation.reglages} className="reglages">
      <button type="button" onClick={() => choisirMode(clair ? "sombre" : "clair")}>
        <Icone nom={clair ? "nuit" : "jour"} className="size-6" />
        {clair ? navigation.passerAuSombre : navigation.passerAuClair}
      </button>
      <button type="button" aria-pressed={cameleon} onClick={changerDePeau}>
        <TeteCameleon className="size-6 shrink-0" />
        {navigation.modeCameleon}
      </button>
      <button type="button" aria-pressed={legers} onClick={basculerEffets}>
        <Icone nom="effets" className="size-6" />
        {navigation.effetsLegers}
      </button>
    </div>
  );
}
