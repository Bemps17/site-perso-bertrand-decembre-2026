const CLE = "mesure-refusee";

/** Le refus reste sur l'appareil du visiteur, sans cookie. */
export function estRefusee(): boolean {
  try {
    return localStorage.getItem(CLE) !== null;
  } catch {
    return false;
  }
}

/** Rend `false` si l'appareil n'a pas pu garder le choix. */
export function choisirRefus(refus: boolean): boolean {
  try {
    if (refus) localStorage.setItem(CLE, "oui");
    else localStorage.removeItem(CLE);
  } catch {
    return false;
  }
  window.dispatchEvent(new Event("mesure-choix"));
  return true;
}

export function suivreRefus(prevenir: () => void): () => void {
  window.addEventListener("mesure-choix", prevenir);
  window.addEventListener("storage", prevenir);
  return () => {
    window.removeEventListener("mesure-choix", prevenir);
    window.removeEventListener("storage", prevenir);
  };
}
