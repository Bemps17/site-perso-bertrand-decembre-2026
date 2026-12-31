import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { LigneACopier } from "@/components/espace/copier";
import { Resultat } from "@/components/espace/resultat";
import { FormulaireSignature } from "@/components/espace/signer";
import { PageSimple } from "@/components/page/page-simple";
import { Icone } from "@/components/ui/icone";
import { DOCUMENT, PDF } from "@/content/admin/documents";
import { contact } from "@/content/contact";
import { DOCUMENTS_CLIENT, ESPACE, PAYER, SIGNER } from "@/content/espace";
import { jour, quand } from "@/lib/contact/affichage";
import { nomDocument, type Complet } from "@/lib/documents/documents";
import { euros, ibanLisible, montantLigne, totaux } from "@/lib/documents/regles";
import { exigerClient } from "@/lib/espace/acces";
import { aSigner, lireSonDocument, texteAccord } from "@/lib/espace/signature";

export const metadata: Metadata = { title: ESPACE.titre, description: ESPACE.description, robots: { index: false, follow: false } };

function Lignes({ document: d }: Pick<Complet, "document">) {
  const t = totaux(d.contenu);
  const sommes: [string, number][] = [
    ...(t.remise > 0 ? ([[PDF.sousTotal, t.sousTotal], [PDF.remise, -t.remise]] as [string, number][]) : []),
    ...(d.contenu.deductions.length > 0 ? ([[PDF.total, t.total], ...d.contenu.deductions.map((x) => [PDF.deduit(x.numero), -x.montant])] as [string, number][]) : []),
  ];
  return (
    <ul className="grid gap-4 text-lg">
      {d.contenu.lignes.map((l, i) => (
        <li key={i} className="flex justify-between gap-6">
          <span className="min-w-0 [overflow-wrap:anywhere]">
            <span className="block font-semibold">{l.nom}{l.quantite !== 1 && ` × ${l.quantite.toLocaleString("fr-FR")}`}</span>
            {l.detail && <span className="block whitespace-pre-line text-brume">{l.detail}</span>}
          </span>
          <span className="shrink-0 tabular-nums">{euros(montantLigne(l), false)}</span>
        </li>
      ))}
      {sommes.map(([titre, montant]) => (
        <li key={titre} className="flex justify-between gap-6 text-brume">
          <span>{titre}</span>
          <span className="shrink-0 tabular-nums">{euros(montant, false)}</span>
        </li>
      ))}
      <li className="flex justify-between gap-6 border-t border-white/15 pt-4 text-2xl font-bold">
        <span>{DOCUMENTS_CLIENT.total}</span>
        <span className="shrink-0 tabular-nums">{euros(t.net, false)}</span>
      </li>
    </ul>
  );
}

/** Ce qui dépend du reste du devis : l'acompte, le délai, le mot de Bertrand et les mentions. */
function Conditions({ document: d }: Pick<Complet, "document">) {
  const { acompte, delai, notes } = d.contenu;
  const lignes = [
    d.sorte === "devis" && acompte > 0 && PDF.acompte(acompte, euros(totaux(d.contenu).acompte, false)),
    d.sorte === "devis" && delai && `${DOCUMENTS_CLIENT.delai} : ${delai}`,
    notes,
    ...(d.fige?.mentions ?? []),
  ].filter(Boolean);
  return lignes.map((l, i) => <p key={i} className="mt-3 whitespace-pre-line text-brume [overflow-wrap:anywhere]">{l}</p>);
}

function Virement({ document: d, reglages }: Complet) {
  // Le RIB imprimé sur la facture, ou celui d'aujourd'hui si elle a été faite avant qu'il soit saisi.
  const moi = d.fige?.emetteur.iban ? d.fige.emetteur : reglages.emetteur;
  if (!moi.iban) return <p className="text-lg">{PAYER.sansRib}</p>;
  const { champs } = PAYER;
  return (
    <>
      <p className="text-lg">{PAYER.texte}</p>
      <div className="divide-y divide-white/15">
        <LigneACopier nom={champs.titulaire} valeur={moi.nom} />
        <LigneACopier nom={champs.iban} valeur={ibanLisible(moi.iban)} copie={moi.iban.replace(/\s/g, "").toUpperCase()} />
        {moi.bic && <LigneACopier nom={champs.bic} valeur={moi.bic} />}
        <LigneACopier nom={champs.montant} valeur={euros(d.net, false)} copie={(d.net / 100).toFixed(2).replace(".", ",")} />
        <LigneACopier nom={champs.reference} valeur={d.numero!} />
      </div>
      <p className="text-brume">{PAYER.prudence}</p>
    </>
  );
}

export default async function PageDocument({ params }: { params: Promise<{ id: string }> }) {
  const { payload, session } = await exigerClient();
  const complet = await lireSonDocument(payload, session.client, (await params).id);
  if (!complet) notFound();
  const { document: d, signature } = complet;
  const devis = d.sorte === "devis";

  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-3xl pb-28">
        <Link href="/espace" prefetch={false} className="inline-flex min-h-11 items-center gap-2 text-lg underline-offset-4 hover:underline">
          <Icone nom="revenir" />
          {ESPACE.retour}
        </Link>
        <h1 className="titre-section mt-4 [overflow-wrap:anywhere]">{nomDocument(d)}</h1>
        {d.contenu.titre && <p className="mt-4 text-xl">{d.contenu.titre}</p>}
        <p className="mt-2 text-lg text-brume">
          {jour(d.emisLe!)}
          {d.limiteLe && d.sorte !== "avoir" && `. ${DOCUMENT.limite[d.sorte]} ${jour(d.limiteLe)}`}.
        </p>

        <section aria-label={DOCUMENT.contenu} className="plaque plaque-espace mt-8">
          <Lignes document={d} />
          <div>
            <Conditions document={d} />
          </div>
          <a href={`/espace/pdf/${d.id}`} target="_blank" className="bouton-verre justify-self-end">
            <Icone nom="devis" />
            {DOCUMENTS_CLIENT.pdf}
            <span className="sr-only">{contact.nouvelOnglet}</span>
          </a>
        </section>

        {devis && aSigner(d) && (
          <section aria-labelledby="signer" className="plaque plaque-espace mt-6">
            <h2 id="signer">{SIGNER.titre}</h2>
            <p className="text-lg">{SIGNER.texte}</p>
            <FormulaireSignature id={d.id} accord={texteAccord(d)} />
          </section>
        )}
        {devis && !aSigner(d) && (
          <Resultat className="plaque plaque-espace mt-6 text-lg font-semibold">
            {signature ? DOCUMENTS_CLIENT.signe(signature.nom, quand(signature.signeLe)) : d.etat === "accepte" ? DOCUMENTS_CLIENT.accepte : DOCUMENTS_CLIENT.expire}
          </Resultat>
        )}
        {d.sorte === "facture" && d.etat === "emis" && (
          <section aria-labelledby="payer" className="plaque plaque-espace mt-6">
            <h2 id="payer">{PAYER.titre}</h2>
            <Virement {...complet} />
          </section>
        )}
        {d.sorte === "facture" && d.etat === "paye" && <p className="plaque plaque-espace mt-6 text-lg font-semibold">{PAYER.payee}</p>}

        <p className="mt-8 text-lg">
          <Link href="/espace#messages" prefetch={false} className="font-semibold underline underline-offset-4">{DOCUMENTS_CLIENT.question}</Link>
        </p>
      </div>
    </PageSimple>
  );
}
