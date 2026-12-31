"use client";

import { useEffect, useRef, type ReactNode } from "react";

/** Vrai entre un envoi et l'arrivée de sa réponse. */
let attendu = false;
export const attendreResultat = () => {
  attendu = true;
};
/** L'envoi est refusé : le formulaire reste, il n'y a rien à attendre. */
export const oublierResultat = () => {
  attendu = false;
};

/** Un formulaire dont la réponse est un `Resultat`. */
export function Envoi({ action, className, children }: { action: () => Promise<void>; className?: string; children: ReactNode }) {
  return (
    <form action={action} onSubmit={attendreResultat} className={className}>
      {children}
    </form>
  );
}

/** Le texte qui remplace un formulaire envoyé : il prend la main, pour être lu et ne pas renvoyer en haut de page. À l'ouverture de la page, il ne fait rien. */
export function Resultat({ className = "", children }: { className?: string; children: ReactNode }) {
  const texte = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    if (!attendu) return;
    attendu = false;
    texte.current?.focus();
  }, []);
  return (
    <p ref={texte} tabIndex={-1} className={`outline-none ${className}`}>
      {children}
    </p>
  );
}
