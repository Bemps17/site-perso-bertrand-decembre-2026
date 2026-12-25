"use client";

import { useSyncExternalStore } from "react";
import { Cameleon } from "@/components/ui/cameleon";
import { Icone } from "@/components/ui/icone";

/** À l'essai : `?cachette=…` choisit l'endroit où se cache la surprise du portrait. Une seule restera. */
const CACHETTES = ["lunettes", "etoile", "epingle", "oeil"] as const;
type Nom = (typeof CACHETTES)[number];

const lire = (): Nom => {
  const voulu = new URLSearchParams(location.search).get("cachette");
  return CACHETTES.find((c) => c === voulu) ?? "lunettes";
};

export function PortraitCachette({ nom: libelle, onClick }: { nom: string; onClick: () => void }) {
  const nom = useSyncExternalStore(() => () => {}, lire, () => "lunettes" as const);
  return (
    <button type="button" className="reveil-cachette" data-cachette={nom} aria-label={libelle} onClick={onClick}>
      {nom === "lunettes" && (
        <>
          <span className="reveil-verre" />
          <span className="reveil-verre" />
          <span className="reveil-eclat" />
        </>
      )}
      {nom === "etoile" && (
        <>
          <span className="reveil-eclat" />
          <Icone nom="voir" className="size-5" />
        </>
      )}
      {nom === "epingle" && <Cameleon />}
      {nom === "oeil" && <Icone nom="voir" className="size-5" />}
    </button>
  );
}
