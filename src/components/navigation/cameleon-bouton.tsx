"use client";

import { Cameleon } from "@/components/ui/cameleon";
import { navigation } from "@/content/site";
import { basculerCameleon, useCameleon } from "@/lib/mode";

/** Le caméléon de la barre cache une surprise : le toucher change de site, du cosmos à l'Amazonie. */
export function BoutonCameleon() {
  const actif = useCameleon();
  return (
    <button type="button" aria-label={navigation.modeCameleon} aria-pressed={actif} onClick={basculerCameleon} className="ilot-marque">
      <Cameleon apparait className="h-9 w-auto lg:h-11" />
    </button>
  );
}
