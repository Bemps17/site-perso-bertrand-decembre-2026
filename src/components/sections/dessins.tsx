import { BedDouble, Car, Croissant, HeartHandshake, HeartPulse, Leaf, Scissors, ShoppingBag, Sparkles, UtensilsCrossed, Zap } from "lucide-react";
import type { ReactNode } from "react";
import type { Metier } from "@/content/accueil/metiers";

/** Un dessin par métier. Leur taille vient d'`arrivee.css` : petit dans le bouton, grand dans la vitrine. */
export const dessins: Record<Metier["cle"], ReactNode> = {
  boulangerie: <Croissant aria-hidden="true" />,
  paysagiste: <Leaf aria-hidden="true" />,
  coiffure: <Scissors aria-hidden="true" />,
  garage: <Car aria-hidden="true" />,
  electricien: <Zap aria-hidden="true" />,
  restaurant: <UtensilsCrossed aria-hidden="true" />,
  boutique: <ShoppingBag aria-hidden="true" />,
  kine: <HeartPulse aria-hidden="true" />,
  gite: <BedDouble aria-hidden="true" />,
  association: <HeartHandshake aria-hidden="true" />,
  autre: <Sparkles aria-hidden="true" />,
};
