export type RaisonEchec = "saisie" | "limite" | "echec";
export type Resultat = { ok: true } | { ok: false; raison: RaisonEchec };

export type Services<Demande> = {
  /** Rend `null` si cette adresse a déjà atteint `LIMITE_PAR_HEURE`. */
  enregistrer: (demande: Demande, empreinte: string) => Promise<string | null>;
  noterCourriel: (id: string, etat: "envoye" | "echec") => Promise<void>;
  envoyer: (demande: Demande) => Promise<void>;
  /** Reçoit un code, jamais le contenu de la demande. */
  signaler: (code: string, erreur: unknown) => void;
};

export const LIMITE_PAR_HEURE = 5;

/**
 * Enregistre d'abord, prévient Bertrand ensuite. Une seule des deux étapes
 * suffit pour que la demande lui parvienne : l'échec n'est dit que si les deux ratent.
 */
export async function traiterDemande<Demande>(
  demande: Demande,
  empreinte: string,
  services: Services<Demande>,
): Promise<Resultat> {
  let id: string | undefined;
  try {
    const recu = await services.enregistrer(demande, empreinte);
    if (recu === null) return { ok: false, raison: "limite" };
    id = recu;
  } catch (erreur) {
    services.signaler("demande_base", erreur);
  }

  let envoye = false;
  try {
    await services.envoyer(demande);
    envoye = true;
  } catch (erreur) {
    services.signaler("demande_courriel", erreur);
  }

  if (id !== undefined) {
    await services
      .noterCourriel(id, envoye ? "envoye" : "echec")
      .catch((erreur: unknown) => services.signaler("demande_base", erreur));
  }
  return id !== undefined || envoye ? { ok: true } : { ok: false, raison: "echec" };
}
