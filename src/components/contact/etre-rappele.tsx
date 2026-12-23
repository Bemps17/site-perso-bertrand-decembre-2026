"use client";

import { useId, useRef, useState, useTransition, type FormEvent } from "react";
import { contact, creneaux, erreursRappel, rappel } from "@/content/contact";
import { demanderRappel } from "@/lib/contact/actions";
import type { RaisonEchec } from "@/lib/contact/rappel";
import { CRENEAUX, type Creneau, type Emplacement } from "@/lib/contact/valeurs";
import { mesurer } from "@/lib/mesure";
import { LienWhatsapp } from "./lien-whatsapp";

/** Chargé à l'ouverture de la fenêtre, pour ne pas alourdir l'arrivée sur la page. */
const chargerSchema = () => import("@/lib/contact/schema");

const boutonPlein =
  "min-h-12 rounded-full bg-aube px-7 font-semibold text-nuit hover:bg-halo disabled:opacity-60";

export function EtreRappele({ emplacement, whatsapp }: { emplacement: Emplacement; whatsapp?: string }) {
  const id = useId();
  const fenetre = useRef<HTMLDialogElement>(null);
  const champ = useRef<HTMLInputElement>(null);
  const confirmation = useRef<HTMLHeadingElement>(null);
  const piege = useRef<HTMLInputElement>(null);
  const ouverture = useRef(0);
  const [telephone, setTelephone] = useState("");
  const [creneau, setCreneau] = useState<Creneau>();
  const [erreur, setErreur] = useState<RaisonEchec>();
  const [envoye, setEnvoye] = useState(false);
  const [enCours, demarrer] = useTransition();

  function ouvrir() {
    ouverture.current = performance.now();
    fenetre.current?.showModal();
    chargerSchema().catch(() => {});
    mesurer("contact_ouvert", { porte: "rappel", emplacement });
  }

  function refuser(raison: RaisonEchec) {
    setErreur(raison);
    mesurer("contact_echec", { porte: "rappel", raison });
    if (raison === "telephone") champ.current?.focus();
  }

  function envoyer(e: FormEvent) {
    e.preventDefault();
    if (enCours) return;
    const saisie = { telephone, creneau, emplacement };
    const controle = { piege: piege.current?.value ?? "", duree: performance.now() - ouverture.current };
    demarrer(async () => {
      // Si le module ne se charge pas, le serveur vérifie avec le même schéma.
      const schema = await chargerSchema().catch(() => undefined);
      if (schema && !schema.schemaRappel.safeParse(saisie).success) return refuser("telephone");
      setErreur(undefined);
      // Une coupure de réseau ne doit pas effacer la saisie.
      const resultat = await demanderRappel(saisie, controle).catch(() => ({ ok: false, raison: "echec" }) as const);
      if (!resultat.ok) return refuser(resultat.raison);
      mesurer("rappel_envoye", { emplacement, creneau_choisi: creneau !== undefined });
      setEnvoye(true);
      requestAnimationFrame(() => confirmation.current?.focus());
    });
  }

  function fermee() {
    if (!envoye) return;
    setEnvoye(false);
    setTelephone("");
    setCreneau(undefined);
  }

  return (
    <>
      <button type="button" onClick={ouvrir} className={boutonPlein}>
        {contact.bouton}
      </button>
      <dialog
        ref={fenetre}
        aria-labelledby={`${id}-titre`}
        onClose={fermee}
        onClick={(e) => e.target === e.currentTarget && fenetre.current?.close()}
        className="mx-auto mt-auto mb-0 w-full max-w-none rounded-t-3xl bg-ombre text-lune backdrop:bg-nuit/70 md:mb-auto md:max-w-md md:rounded-3xl"
      >
        <div className="p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] md:p-8">
          <div className="flex items-start justify-between gap-4">
            <h2 id={`${id}-titre`} ref={confirmation} tabIndex={-1} className="text-3xl font-bold outline-none">
              {envoye ? rappel.confirmation : rappel.titre}
            </h2>
            <button
              type="button"
              onClick={() => fenetre.current?.close()}
              className="-mt-1 -mr-2 min-h-11 px-2 text-brume hover:text-lune"
            >
              {rappel.fermer}
            </button>
          </div>
          {envoye ? (
            <p className="mt-4 text-lg">
              {rappel.confirmationTexte} <span className="whitespace-nowrap font-semibold">{telephone}</span>.
            </p>
          ) : (
            <form onSubmit={envoyer} noValidate className="mt-6">
              <label htmlFor={`${id}-tel`} className="font-semibold">
                {rappel.telephone}
              </label>
              <input
                ref={champ}
                id={`${id}-tel`}
                type="tel"
                name="tel"
                autoComplete="tel"
                autoFocus
                required
                maxLength={40}
                value={telephone}
                onChange={(e) => {
                  if (!telephone) mesurer("rappel_commence", { emplacement });
                  setTelephone(e.target.value);
                  if (erreur === "telephone") setErreur(undefined);
                }}
                aria-invalid={erreur === "telephone"}
                aria-describedby={`${id}-usage${erreur ? ` ${id}-erreur` : ""}`}
                className="mt-2 h-14 w-full rounded-xl border border-brume/60 bg-nuit px-4 text-xl tabular-nums aria-invalid:border-aube"
              />
              <p id={`${id}-usage`} className="mt-2 text-brume">
                {rappel.usage}
              </p>
              <fieldset className="mt-6">
                <legend className="font-semibold">{rappel.creneau}</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {CRENEAUX.map((c) => (
                    <button
                      key={c}
                      type="button"
                      aria-pressed={creneau === c}
                      onClick={() => setCreneau(creneau === c ? undefined : c)}
                      className="min-h-11 rounded-full border border-brume/60 px-4 aria-pressed:border-lune aria-pressed:bg-lune aria-pressed:text-nuit"
                    >
                      {creneaux[c]}
                    </button>
                  ))}
                </div>
              </fieldset>
              {/* Champ piège : invisible, seuls les robots le remplissent. */}
              <input ref={piege} name="suite" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
              <div role="alert">
                {erreur && (
                  <p id={`${id}-erreur`} className="mt-5 text-halo">
                    {erreursRappel[erreur]}
                  </p>
                )}
              </div>
              <button type="submit" aria-disabled={enCours} className={`${boutonPlein} mt-6 w-full aria-disabled:opacity-60`}>
                {enCours ? rappel.envoi : rappel.envoyer}
              </button>
              {erreur && erreur !== "telephone" && whatsapp && (
                <div className="mt-3 grid text-center *:justify-center">
                  <LienWhatsapp href={whatsapp} emplacement={emplacement} texte={erreursRappel.secours} />
                </div>
              )}
            </form>
          )}
        </div>
      </dialog>
    </>
  );
}
