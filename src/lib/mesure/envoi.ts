import type { Mesure } from "./index";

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
    const { ouvrirPosthog } = await import("./posthog");
    const capturer = ouvrirPosthog(cle);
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
