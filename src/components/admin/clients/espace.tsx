import { Link } from "@payloadcms/ui";
import { after } from "next/server";
import type { Payload } from "payload";
import { Conversation } from "@/components/espace/conversation";
import { Fichiers } from "@/components/espace/fichiers";
import { ADMIN_ESPACE, ECHANGES } from "@/content/espace";
import { lireAvisDuClient } from "@/lib/avis/avis";
import type { Client } from "@/lib/clients/fiches";
import { jour, quand } from "@/lib/contact/affichage";
import { lireAcces, type Acces } from "@/lib/espace/acces";
import { fichiersAffiches, messagesAffiches } from "@/lib/espace/affichage";
import { lireFichiers, lireMessages, lireNouveaux, marquerLu } from "@/lib/espace/echanges";
import { Icone } from "../icone";
import { AvisDuClient } from "./avis";
import { BoutonEnvoi } from "./bouton";
import { confirmerPourClient, ecrireAuClient, fermerAcces, preparerPourClient, retirerDuClient } from "./espace-actions";
import { Confirmer, Section } from "./fiche";
import { Invitation } from "./invitation";

const { etat } = ADMIN_ESPACE;
const phraseAcces = (a: Acces | null) =>
  !a
    ? etat.aucun
    : [a.ouvertLe && etat.ouvert(a.email!), a.vuLe && etat.vu(quand(a.vuLe)), a.invitationFin ? etat.invite(jour(a.invitationFin)) : !a.ouvertLe && etat.perime].filter(Boolean).join(" ");

/** Sur la fiche : où en est son espace, et ce qui attend d'être lu. */
export async function ResumeEspace({ payload, client }: { payload: Payload; client: number }) {
  const [acces, [nouveau]] = await Promise.all([lireAcces(payload, client), lireNouveaux(payload, 1, client)]);
  return (
    <Section id="espace" titre={ADMIN_ESPACE.titre}>
      {nouveau && <p className="text-lg font-semibold text-aube">{ADMIN_ESPACE.nouveaux(nouveau.messages, nouveau.fichiers)}</p>}
      <p className="max-w-[50ch] text-brume">{acces ? phraseAcces(acces) : ADMIN_ESPACE.texte}</p>
      <Link href={`/admin/clients/${client}/espace`} className="bouton-verre justify-self-end md:justify-self-start" prefetch={false}>
        <Icone nom={acces ? "whatsapp" : "envoyer"} />
        {acces ? ADMIN_ESPACE.ouvrir : ADMIN_ESPACE.inviter}
      </Link>
    </Section>
  );
}

export async function EspaceDuClient({ payload, client: c }: { payload: Payload; client: Client }) {
  const [acces, messages, fichiers, avis] = await Promise.all([lireAcces(payload, c.id), lireMessages(payload, c.id), lireFichiers(payload, c.id), lireAvisDuClient(payload, c.id)]);
  after(() => marquerLu(payload, c.id, false));
  return (
    <>
      <h1 className="titre-ecran">{ADMIN_ESPACE.titre}</h1>
      <p className="mt-2 text-lg text-brume">{c.nom}</p>
      <div className="fiche-colonnes">
        <div>
          <Section id="messages" titre={ECHANGES.messages}>
            {!acces?.ouvertLe && <p className="text-brume">{ADMIN_ESPACE.sansAcces}</p>}
            <Conversation messages={messagesAffiches(messages)} cote="moi" ecrire={ecrireAuClient.bind(null, c.id)} />
          </Section>
        </div>
        <div>
          <Section id="acces" titre={ADMIN_ESPACE.acces}>
            <p className="max-w-[50ch] text-lg">{phraseAcces(acces)}</p>
            <Invitation client={c.id} telephone={c.telephone} email={c.email} nouveau={Boolean(acces?.ouvertLe)} />
            {acces && (
              <Confirmer icone="opposition" bouton={ADMIN_ESPACE.fermer} aide={ADMIN_ESPACE.fermerAide}>
                <form action={fermerAcces.bind(null, c.id)} className="mt-2">
                  <BoutonEnvoi className="bouton-verre text-halo">{ADMIN_ESPACE.fermerOui}</BoutonEnvoi>
                </form>
              </Confirmer>
            )}
          </Section>
          <Section id="fichiers" titre={ECHANGES.fichiers}>
            <Fichiers
              fichiers={fichiersAffiches(fichiers)}
              cote="moi"
              adresse="/fichier-client"
              actions={{ preparer: preparerPourClient.bind(null, c.id), confirmer: confirmerPourClient.bind(null, c.id), retirer: retirerDuClient.bind(null, c.id) }}
            />
          </Section>
          <AvisDuClient client={c.id} avis={avis} fichiers={fichiers} />
        </div>
      </div>
    </>
  );
}
