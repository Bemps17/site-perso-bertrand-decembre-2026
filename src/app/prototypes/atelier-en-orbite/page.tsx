import type { Metadata } from "next";
import { prototypes } from "@/content/prototypes";
import { Essai } from "../essai";

const prototype = prototypes.liste[1];

export const metadata: Metadata = { title: prototype.nom };

export default function AtelierEnOrbite() {
  return <Essai prototype={prototype} />;
}
