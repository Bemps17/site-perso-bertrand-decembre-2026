import type { Rappel } from "./schema";

export type RaisonEchec = "telephone" | "limite" | "echec";
export type ResultatRappel = { ok: true; telephone: string } | { ok: false; raison: RaisonEchec };

export type Services = {
  /** Demandes déjà reçues de cette adresse depuis une heure. */
  compterRecents: (empreinte: string) => Promise<number>;
  enregistrer: (demande: Rappel, empreinte: string) => Promise<string>;
  noterCourriel: (id: string, etat: "envoye" | "echec") => Promise<void>;
  envoyer: (demande: Rappel) => Promise<void>;
  /** Reçoit un code, jamais le contenu de la demande. */
  signaler: (code: string, erreur: unknown) => void;
};

export const LIMITE_PAR_HEURE = 5;

/**
 * Enregistre d'abord, prévient Bertrand ensuite. Une seule des deux étapes
 * suffit pour que la demande lui parvienne : l'échec n'est dit que si les deux ratent.
 */
export async function traiterRappel(demande: Rappel, empreinte: string, services: Services): Promise<ResultatRappel> {
  let id: string | undefined;
  try {
    if ((await services.compterRecents(empreinte)) >= LIMITE_PAR_HEURE) return { ok: false, raison: "limite" };
    id = await services.enregistrer(demande, empreinte);
  } catch (erreur) {
    services.signaler("rappel_base", erreur);
  }

  let envoye = false;
  try {
    await services.envoyer(demande);
    envoye = true;
  } catch (erreur) {
    services.signaler("rappel_courriel", erreur);
  }

  if (id !== undefined) {
    await services
      .noterCourriel(id, envoye ? "envoye" : "echec")
      .catch((erreur: unknown) => services.signaler("rappel_base", erreur));
  }
  return id !== undefined || envoye ? { ok: true, telephone: demande.telephone } : { ok: false, raison: "echec" };
}
