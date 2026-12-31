import posthog from "posthog-js/dist/module.slim.no-external";
import { AnalyticsExtensions } from "posthog-js/dist/extension-bundles";
// Mesure de vitesse incluse ici : rien n'est téléchargé depuis un autre site.
import "posthog-js/dist/web-vitals";
import { nettoyer } from "./confidentialite";
import type { Lieu } from "./envoi";
import { estRefusee } from "./refus";

const { historyAutocapture, webVitalsAutocapture } = AnalyticsExtensions;

/** Chargé à la demande par `envoi.ts`, jamais avec la page. Réglages expliqués dans docs/SUIVI.md. */
export function ouvrirPosthog(cle: string, lieu: Lieu): (nom: string, proprietes: Record<string, unknown>) => void {
  posthog.init(cle, {
    api_host: "/ingest",
    ui_host: "https://eu.posthog.com",
    defaults: "2026-08-30",
    extensionClasses: { historyAutocapture, webVitalsAutocapture },
    cookieless_mode: "always",
    person_profiles: "identified_only",
    autocapture: false,
    // Sans `web_vitals_attribution: false`, PostHog attend une version plus lourde, non incluse ici, et ne mesure rien.
    capture_performance: { web_vitals: true, web_vitals_attribution: false, network_timing: false },
    disable_session_recording: true,
    disable_external_dependency_loading: true,
    advanced_disable_flags: true,
    // L'événement entier : PostHog recopie l'adresse de la page hors de `properties`.
    before_send: (evenement) => {
      // Ni l'espace client ni l'administration ne se mesurent : ni leurs pages, ni leurs liens.
      if (!evenement || estRefusee() || /^\/(espace|admin)(\/|$)/.test(window.location.pathname)) return null;
      const propre = nettoyer(evenement);
      return { ...propre, properties: { ...propre.properties, site: "decembre-2026", ...lieu } };
    },
  });
  return (nom, proprietes) => void posthog.capture(nom, proprietes);
}
