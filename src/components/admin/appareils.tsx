"use client";

import { useAuth } from "@payloadcms/ui";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import type { Appareil } from "@/cms/appareils";
import { APPAREILS } from "@/content/admin/acces";
import { appeler } from "./appel";
import { Icone } from "./icone";

const JOUR = 24 * 60 * 60 * 1000;
const date = new Intl.DateTimeFormat("fr-FR", { day: "numeric", month: "long", timeZone: "Europe/Paris" });

/** Chaque jour de visite repousse la fin de la connexion. Seul un appareil de confiance a plus d'un jour devant lui. */
export function Prolonger({ jours }: { jours: number }) {
  const { refreshCookieAsync, tokenExpirationMs } = useAuth();
  const fait = useRef(false);
  useEffect(() => {
    if (fait.current || !tokenExpirationMs) return;
    const reste = tokenExpirationMs - Date.now();
    if (reste < JOUR || reste > (jours - 1) * JOUR) return;
    fait.current = true;
    void refreshCookieAsync();
  }, [jours, refreshCookieAsync, tokenExpirationMs]);
  return null;
}

export function Appareils({ liste }: { liste: Appareil[] }) {
  const router = useRouter();
  const [envoi, setEnvoi] = useState<string>();
  const [message, setMessage] = useState<string>();

  async function retirer(appareil: Appareil) {
    setEnvoi(appareil.session);
    setMessage(undefined);
    const r = await appeler("/appareils/retirer", { session: appareil.session });
    setEnvoi(undefined);
    setMessage(r.ok ? APPAREILS.retire(appareil.nom) : r.message);
    if (r.ok) router.refresh();
  }

  return (
    <section aria-labelledby="appareils">
      <h2 id="appareils">
        <Icone nom="appareil" className="size-6 text-aube" />
        {APPAREILS.titre}
      </h2>
      <p className="text-brume">{liste.length > 0 ? APPAREILS.intro : APPAREILS.vide}</p>
      {liste.length > 0 && (
        <ul className="appareils">
          {liste.map((a) => (
            <li key={a.session}>
              <span>
                <strong>{a.nom}</strong>
                <span className="text-brume">{a.ici ? APPAREILS.ici : APPAREILS.vu(date.format(new Date(a.vu)))}</span>
              </span>
              {!a.ici && (
                <button type="button" className="bouton-verre" disabled={envoi !== undefined} aria-label={`${APPAREILS.retirer} : ${a.nom}`} onClick={() => retirer(a)}>
                  {APPAREILS.retirer}
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      <p role="status">{message}</p>
    </section>
  );
}
