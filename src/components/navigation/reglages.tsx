"use client";

import type { ReactNode } from "react";
import { InterrupteurMode } from "@/components/ui/interrupteur";
import { navigation } from "@/content/site";
import { basculerEffets, useEffetsLegers } from "@/lib/mode";

/** Les réglages, dans les trois points, puis les pages secondaires (`children`). Le mode clair n'y est que sur téléphone : sur ordinateur, il est dans la barre. */
export function Reglages({ children }: { children?: ReactNode }) {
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
      {children}
    </div>
  );
}
