"use client";

import { createContext, useContext, useState, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { charte } from "@/content/charte";
import { Copier } from "./copier";

const Technique = createContext({ ouvert: false, basculer: () => {} });

/** Le mode technique : fermé, la page parle à tout le monde ; ouvert, chaque partie montre son code. */
export function ModeTechnique({ children }: { children: ReactNode }) {
  const [ouvert, setOuvert] = useState(false);
  return <Technique value={{ ouvert, basculer: () => setOuvert(!ouvert) }}>{children}</Technique>;
}

export function BoutonTechnique() {
  const { ouvert, basculer } = useContext(Technique);
  return (
    <button type="button" aria-pressed={ouvert} onClick={basculer} className="bouton-verre aria-pressed:bg-none! aria-pressed:bg-lune! aria-pressed:text-nuit!">
      <Icone nom={ouvert ? "valide" : "tech"} />
      {charte.technique}
    </button>
  );
}

export function Code({ children }: { children: string }) {
  if (!useContext(Technique).ouvert) return null;
  return (
    <div className="zone-nuit mt-8 rounded-2xl border border-white/15 bg-ombre p-4 md:p-6">
      <Copier valeur={children} nom={charte.copier} className="font-semibold" />
      <pre tabIndex={0} className="mt-2 overflow-x-auto text-sm leading-relaxed text-brume">
        <code>{children}</code>
      </pre>
    </div>
  );
}
