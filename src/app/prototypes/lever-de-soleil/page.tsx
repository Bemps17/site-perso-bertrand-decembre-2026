import type { Metadata } from "next";
import { prototypes } from "@/content/prototypes";
import { Essai } from "../essai";

const prototype = prototypes.liste[0];

export const metadata: Metadata = { title: prototype.nom };

export default function LeverDeSoleil() {
  return <Essai prototype={prototype} />;
}
