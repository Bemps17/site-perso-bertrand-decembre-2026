"use client";

import { usePathname, useRouter } from "next/navigation";
import { Cameleon } from "@/components/ui/cameleon";
import { navigation } from "@/content/site";
import { basculerCameleon, useCameleon } from "@/lib/mode";

/** Le caméléon de la barre cache une surprise : le toucher change la peau de l'arrivée. */
export function BoutonCameleon() {
  const actif = useCameleon();
  const adresse = usePathname();
  const router = useRouter();

  function changerDePeau() {
    if (adresse === "/") {
      basculerCameleon();
      scrollTo({ top: 0 });
      return;
    }
    // La peau n'habille que l'arrivée : on y va.
    if (!actif) basculerCameleon();
    router.push("/");
  }

  return (
    <button type="button" aria-label={navigation.modeCameleon} aria-pressed={actif} onClick={changerDePeau} className="ilot-marque">
      <Cameleon apparait className="h-9 w-auto lg:h-11" />
    </button>
  );
}
