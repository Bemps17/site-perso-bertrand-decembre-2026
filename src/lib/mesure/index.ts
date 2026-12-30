import type { Emplacement, TypeProjet } from "@/lib/contact/valeurs";

/** Événements de docs/SUIVI.md. Jamais de numéro, de nom, d'e-mail ni de message. */
export type Evenements = {
  contact_ouvert: { porte: "rappel" | "devis"; emplacement: Emplacement };
  rappel_commence: { emplacement: Emplacement };
  rappel_envoye: { emplacement: Emplacement; creneau_choisi: boolean };
  whatsapp_clique: { emplacement: Emplacement };
  tarifs_ouverts: { emplacement: Emplacement };
  realisation_vue: { slug: string };
  demo_ouverte: { slug: string };
  devis_etape: { etape: "projet" | "precisions" | "besoin" | "reponse"; type_projet: TypeProjet };
  devis_envoye: { type_projet: TypeProjet };
  /** La famille de métiers seulement, jamais ce que le visiteur a écrit. */
  ebauche_creee: { famille: string };
  ebauche_voulue: { famille: string };
  contact_echec: { porte: "rappel" | "devis"; raison: string };
  scene_niveau: { niveau: "complet" | "allege" | "fixe"; raison: string };
};

export type Mesure = { nom: string; proprietes: Record<string, unknown> };

/** Signale un événement dans la page. `envoi.ts` le transmet à PostHog quand la mesure est active. */
export function mesurer<N extends keyof Evenements>(nom: N, proprietes: Evenements[N]): void {
  window.dispatchEvent(new CustomEvent<Mesure>("mesure", { detail: { nom, proprietes } }));
}
