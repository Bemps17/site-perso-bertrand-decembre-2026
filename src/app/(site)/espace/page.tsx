import type { Metadata } from "next";
import Link from "next/link";
import { after } from "next/server";
import { PageSimple } from "@/components/page/page-simple";
import { VotreAvis } from "@/components/espace/avis";
import { Conversation } from "@/components/espace/conversation";
import { Fichiers } from "@/components/espace/fichiers";
import { Icone } from "@/components/ui/icone";
import { DOCUMENT, nomEtat } from "@/content/admin/documents";
import { DOCUMENTS_CLIENT, ECHANGES, ESPACE } from "@/content/espace";
import { lireAvisDuClient } from "@/lib/avis/avis";
import { jour } from "@/lib/contact/affichage";
import { nomDocument } from "@/lib/documents/documents";
import { depassee, euros } from "@/lib/documents/regles";
import { exigerClient } from "@/lib/espace/acces";
import { confirmer, ecrire, preparer, retirer, sortir } from "@/lib/espace/actions";
import { fichiersAffiches, messagesAffiches } from "@/lib/espace/affichage";
import { lireFichiers, lireMessages, marquerLu } from "@/lib/espace/echanges";
import { aSigner, documentsVisibles } from "@/lib/espace/signature";

export const metadata: Metadata = { title: ESPACE.titre, description: ESPACE.description, robots: { index: false, follow: false } };

export default async function PageEspace() {
  const { payload, session } = await exigerClient();
  const [messages, fichiers, documents, avis] = await Promise.all([lireMessages(payload, session.client), lireFichiers(payload, session.client), documentsVisibles(payload, session.client), lireAvisDuClient(payload, session.client)]);
  after(() => marquerLu(payload, session.client, true));

  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-6xl pb-28">
        <div className="flex flex-wrap items-start justify-between gap-6 md:flex-nowrap">
          <div>
            <h1 className="titre-section">{ESPACE.bonjour(session.nom)}</h1>
            <p className="mt-4 max-w-[50ch] text-xl text-pretty">{ESPACE.intro}</p>
          </div>
          <form action={sortir} className="ml-auto shrink-0">
            <button className="bouton-verre">
              <Icone nom="sortie" />
              {ESPACE.sortir}
            </button>
          </form>
        </div>

        <div className="mt-10 grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="grid gap-6">
            <section aria-labelledby="documents" className="plaque plaque-espace">
              <h2 id="documents">{DOCUMENTS_CLIENT.titre}</h2>
              {documents.length === 0 ? (
                <p className="text-lg text-brume">{DOCUMENTS_CLIENT.vide}</p>
              ) : (
                <ul className="divide-y divide-white/15">
                  {documents.map((d) => {
                    const retard = d.etat === "emis" && depassee(d.limiteLe);
                    return (
                      <li key={d.id} className="flex flex-wrap items-center justify-between gap-x-6 gap-y-3 py-4 first:pt-0 last:pb-0">
                        <div className="min-w-0">
                          <p className="text-lg font-semibold">{nomDocument(d)}</p>
                          {d.contenu.titre && <p className="[overflow-wrap:anywhere]">{d.contenu.titre}</p>}
                          <p className="text-brume">
                            {euros(d.net, false)} · {d.etat === "emis" && d.sorte !== "avoir" && !(d.sorte === "devis" && retard) ? `${DOCUMENT.limite[d.sorte]} ${jour(d.limiteLe!)}` : nomEtat(d.sorte, d.etat, retard)}
                          </p>
                        </div>
                        <Link href={`/espace/document/${d.id}`} prefetch={false} className={`ml-auto ${aSigner(d) || (d.sorte === "facture" && d.etat === "emis") ? "bouton-plein" : "bouton-verre"}`}>
                          {aSigner(d) ? DOCUMENTS_CLIENT.lireEtSigner : d.sorte === "facture" && d.etat === "emis" ? DOCUMENTS_CLIENT.payer : DOCUMENTS_CLIENT.voir}
                          <span className="sr-only"> : {nomDocument(d)}</span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </section>

            <section aria-labelledby="fichiers" className="plaque plaque-espace">
              <h2 id="fichiers">{ECHANGES.fichiers}</h2>
              <Fichiers fichiers={fichiersAffiches(fichiers)} cote="client" adresse="/espace/fichier" actions={{ preparer, confirmer, retirer }} />
            </section>

            {avis && <VotreAvis avis={avis} session={session} />}
          </div>

          <section id="messages" aria-labelledby="titre-messages" className="plaque plaque-espace scroll-mt-28">
            <h2 id="titre-messages">{ECHANGES.messages}</h2>
            <Conversation messages={messagesAffiches(messages)} cote="client" ecrire={ecrire} />
          </section>
        </div>
      </div>
    </PageSimple>
  );
}
