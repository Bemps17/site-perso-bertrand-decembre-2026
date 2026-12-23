import { notFound } from "next/navigation";

/** Toute adresse inconnue mène à la page « introuvable » du site : avec deux mises en page racines, Next.js ne la choisit pas seul. */
export default function Inconnu() {
  notFound();
}
