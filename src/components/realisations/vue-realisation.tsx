"use client";

import { useEffect } from "react";
import { mesurer } from "@/lib/mesure";

/** Compte l'ouverture d'une fiche. N'affiche rien. */
export function VueRealisation({ slug }: { slug: string }) {
  useEffect(() => mesurer("realisation_vue", { slug }), [slug]);
  return null;
}
