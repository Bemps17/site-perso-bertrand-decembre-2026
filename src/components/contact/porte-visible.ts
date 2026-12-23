"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";

/** Vrai quand une porte de contact de la page (`data-porte`) est à l'écran : la barre évite alors un second bouton plein. */
export function usePorteVisible(): boolean {
  const adresse = usePathname();
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const visibles = new Set<Element>();
    const observateur = new IntersectionObserver((entrees) => {
      for (const { target, isIntersecting } of entrees) {
        if (isIntersecting) visibles.add(target);
        else visibles.delete(target);
      }
      setVisible(visibles.size > 0);
    });
    const portes = document.querySelectorAll('[data-porte]:not([data-porte="barre_mobile"])');
    if (portes.length === 0) requestAnimationFrame(() => setVisible(false));
    portes.forEach((p) => observateur.observe(p));
    return () => observateur.disconnect();
  }, [adresse]);

  return visible;
}
