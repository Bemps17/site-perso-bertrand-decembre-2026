"use client";

import { useRouter } from "next/navigation";
import { useActionState, useEffect, useRef } from "react";
import { ECHANGES } from "@/content/espace";
import type { EtatMessage } from "@/lib/espace/actions";
import { MESSAGE_MAX } from "@/lib/espace/regles";
import { occuper } from "./occuper";

export type Cote = "client" | "moi";
/** La date arrive déjà écrite : le serveur et le téléphone pourraient ne pas être à la même heure. */
export type MessageAffiche = { id: number; duClient: boolean; texte: string; le: string; lu: boolean };

/** La même conversation, vue par le client ou par Bertrand. */
export function Conversation({ messages, cote, ecrire }: { messages: MessageAffiche[]; cote: Cote; ecrire: (etat: EtatMessage, formulaire: FormData) => Promise<EtatMessage> }) {
  const [etat, envoyer, enCours] = useActionState(ecrire, { envois: 0 });
  const formulaire = useRef<HTMLFormElement>(null);
  const bouton = useRef<HTMLButtonElement>(null);
  const avant = useRef(etat);
  const fil = useRef<HTMLOListElement>(null);
  const routeur = useRouter();
  const dernier = messages.at(-1)?.id;

  useEffect(() => {
    fil.current?.scrollTo({ top: fil.current.scrollHeight });
  }, [dernier]);

  // Le formulaire se refait après chaque envoi : la main revient au bouton, ou au texte s'il est à corriger.
  useEffect(() => {
    if (avant.current === etat) return;
    avant.current = etat;
    if (etat.erreur) formulaire.current?.querySelector("textarea")?.focus();
    else bouton.current?.focus({ preventScroll: true });
  }, [etat]);

  // En revenant sur la page, on voit ce qui est arrivé entre-temps.
  useEffect(() => {
    const revenir = () => document.visibilityState === "visible" && routeur.refresh();
    document.addEventListener("visibilitychange", revenir);
    return () => document.removeEventListener("visibilitychange", revenir);
  }, [routeur]);

  return (
    <>
      {messages.length === 0 ? (
        <p className="text-lg text-brume">{ECHANGES.vide[cote]}</p>
      ) : (
        <ol ref={fil} className="fil" tabIndex={0} aria-label={ECHANGES.messages}>
          {messages.map((m) => {
            const amoi = m.duClient === (cote === "client");
            return (
              <li key={m.id} data-amoi={amoi}>
                <p className="bulle">{m.texte}</p>
                <p className="bulle-pied">
                  {ECHANGES.auteur[cote][m.duClient ? "client" : "moi"]}, {m.le}
                  {amoi && m.lu && m.id === dernier && ` · ${ECHANGES.lu}`}
                </p>
              </li>
            );
          })}
        </ol>
      )}
      <form ref={formulaire} key={etat.envois} action={envoyer} className="ecrire">
        <label htmlFor="texte" className="text-lg font-semibold">{ECHANGES.message}</label>
        <textarea key={etat.texte} id="texte" name="texte" rows={3} required aria-invalid={Boolean(etat.erreur)} maxLength={MESSAGE_MAX} defaultValue={etat.texte} aria-describedby={etat.erreur && "message-erreur"} />
        {etat.erreur && <p id="message-erreur" role="alert" className="font-semibold text-halo">{etat.erreur}</p>}
        <button className="bouton-plein justify-self-end" ref={bouton} {...occuper(enCours)}>{ECHANGES.envoyer}</button>
      </form>
      <p role="status" className="sr-only">{!enCours && !etat.erreur && etat.envois > 0 && ECHANGES.envoye}</p>
    </>
  );
}
