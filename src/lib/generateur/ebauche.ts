import { besoins, couleurs, resumeEbauche as mots, styles } from "@/content/generateur";
import { FONCTIONS, type Fonction } from "@/lib/contact/valeurs";
import { trouverFamille, type Demande } from "./fabriquer";

const CLE = "ebauche";
export type Ebauche = { besoin: string; entreprise: string; fonctions: Fonction[] };

/** Les réponses de l'essai, prêtes pour la demande de devis. */
export function resumer(d: Demande): Ebauche {
  const services = d.services.split("\n").map((s) => s.trim()).filter(Boolean);
  const siens = services.join() !== trouverFamille(d.activite).services.map(([n]) => n).join();
  return {
    besoin: [
      mots.debut,
      `${mots.activite} : ${d.activite.trim()}${d.ville.trim() && `, ${d.ville.trim()}`}`,
      d.besoins.length > 0 && `${mots.besoins} : ${d.besoins.map((b) => besoins[b].nom.toLowerCase()).join(", ")}`,
      `${mots.style} : ${styles[d.style].toLowerCase()}${d.couleur ? `, ${couleurs[d.couleur].toLowerCase()}` : ""}`,
      siens && services.length > 0 && `${mots.services} : ${services.join(", ")}`,
    ].filter(Boolean).join("\n").slice(0, 2000),
    entreprise: d.nom.trim(),
    fonctions: FONCTIONS.filter((f) => (d.besoins as readonly string[]).includes(f) && f !== "photos"),
  };
}

/** Reste dans l'onglet, le temps d'aller jusqu'au formulaire. */
export function garder(d: Demande): void {
  try {
    sessionStorage.setItem(CLE, JSON.stringify(resumer(d)));
  } catch {
    // Stockage refusé : le formulaire s'ouvre vide.
  }
}

export function reprendre(): Ebauche | undefined {
  try {
    const brut = sessionStorage.getItem(CLE);
    sessionStorage.removeItem(CLE);
    return brut ? (JSON.parse(brut) as Ebauche) : undefined;
  } catch {
    return undefined;
  }
}
