import type { Mesure } from "./index";
import { estRefusee } from "./refus";

/**
 * Transmet les événements à PostHog, sans cookie. L'outil se charge une fois la page prête ;
 * ce qui arrive avant est gardé, puis envoyé.
 */
export function demarrerEnvoi(cle: string): void {
  const attente: Mesure[] = [];
  let transmettre = (mesure: Mesure): void => {
    attente.push(mesure);
  };
  window.addEventListener("mesure", (e) => transmettre((e as CustomEvent<Mesure>).detail));

  async function charger() {
    const lieu = estRefusee() ? null : await lireLieu();
    if (!lieu) {
      transmettre = () => {};
      attente.length = 0;
      return;
    }
    const { ouvrirPosthog } = await import("./posthog");
    const capturer = ouvrirPosthog(cle, lieu);
    transmettre = ({ nom, proprietes }) => capturer(nom, proprietes);
    attente.splice(0).forEach(transmettre);
  }

  // Safari n'a pas requestIdleCallback.
  const programmer = () => {
    const lancer = () => void charger().catch(() => {}); // un bloqueur ne doit rien casser
    if ("requestIdleCallback" in window) requestIdleCallback(lancer, { timeout: 3000 });
    else setTimeout(lancer, 1000);
  };
  if (document.readyState === "complete") programmer();
  else window.addEventListener("load", programmer, { once: true });
}

export type Lieu = { ville?: string; pays?: string };

/** Ville et pays, ou `null` quand la visite ne se compte pas. Une panne ne fait pas perdre la visite, seulement le lieu. */
async function lireLieu(): Promise<Lieu | null> {
  try {
    const reponse = await fetch("/ici", { signal: AbortSignal.timeout(2000) });
    if (reponse.status === 204) return null;
    const { ville, pays } = (await reponse.json()) as { ville: string | null; pays: string | null };
    return { ...(ville && { ville }), ...(pays && { pays }) };
  } catch {
    return {};
  }
}
