import type { Emplacement } from "@/lib/contact/valeurs";

/** Événements de docs/SUIVI.md. Jamais de numéro, de nom, d'e-mail ni de message. */
export type Evenements = {
  contact_ouvert: { porte: "rappel" | "devis"; emplacement: Emplacement };
  rappel_commence: { emplacement: Emplacement };
  rappel_envoye: { emplacement: Emplacement; creneau_choisi: boolean };
  whatsapp_clique: { emplacement: Emplacement };
  tarifs_ouverts: { emplacement: Emplacement };
  demo_ouverte: { slug: string };
  contact_echec: { porte: "rappel" | "devis"; raison: string };
};

/** Signale un événement dans la page. Le lot 2.3 le transmettra à PostHog. */
export function mesurer<N extends keyof Evenements>(nom: N, proprietes: Evenements[N]): void {
  window.dispatchEvent(new CustomEvent("mesure", { detail: { nom, proprietes } }));
}
