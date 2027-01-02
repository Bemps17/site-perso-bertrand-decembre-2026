import { Link } from "@payloadcms/ui";
import type { Payload } from "payload";
import { BESOINS, PRIX, STATUT } from "@/content/admin/besoins";
import { besoinsDuClient, lireCatalogue, listerBesoins, type Apercu } from "@/lib/besoins/besoins";
import { prixARevoir } from "@/lib/besoins/moteur";
import { jourDe } from "@/lib/clients/regles";
import { quand } from "@/lib/contact/affichage";
import { BoutonEnvoi } from "../clients/bouton";
import { Section } from "../clients/fiche";
import { Icone } from "../icone";
import { commencerEntretien } from "./actions";

const COMMENCE: readonly string[] = ["brouillon", "envoye", "en-cours"];

function Ligne({ besoin: b, avecClient }: { besoin: Apercu; avecClient: boolean }) {
  return (
    <li>
      <Link href={`/admin/besoins/${b.id}${COMMENCE.includes(b.statut) ? "/questions" : ""}`} className="ligne-client" prefetch={false}>
        <span className="min-w-0">
          <span className="block text-lg font-semibold">{avecClient ? b.nomClient : b.reference}</span>
          {avecClient && <span className="block text-brume">{b.reference}</span>}
        </span>
        <span className="min-w-0">
          <span className="etiquette" data-etat={b.statut === "validee" ? "accepte" : b.statut}>{STATUT[b.statut]}</span>
          <span className="mt-1 block text-brume">{BESOINS.modifie(quand(b.modifieLe))}</span>
        </span>
        <Icone nom="ouvrir" className="size-5 text-brume" />
      </Link>
    </li>
  );
}

const Liste = ({ besoins, avecClient }: { besoins: Apercu[]; avecClient: boolean }) => (
  <ul className="divide-y divide-white/15">
    {besoins.map((b) => <Ligne key={b.id} besoin={b} avecClient={avecClient} />)}
  </ul>
);

/** Sur la fiche du client. */
export async function BesoinsDuClient({ payload, client }: { payload: Payload; client: number }) {
  const besoins = await besoinsDuClient(payload, client);
  return (
    <Section id="besoins" titre={BESOINS.titre}>
      {besoins.length > 0 ? <Liste besoins={besoins} avecClient={false} /> : <p className="max-w-[50ch] text-brume">{BESOINS.ficheVide}</p>}
      <form action={commencerEntretien} className="justify-self-end md:justify-self-start">
        <input type="hidden" name="client" value={client} />
        <BoutonEnvoi className="bouton-verre">
          <Icone nom="besoins" />
          {besoins.length > 0 ? BESOINS.nouveau : BESOINS.commencer}
        </BoutonEnvoi>
      </form>
    </Section>
  );
}

export async function ListeBesoins({ payload }: { payload: Payload }) {
  const [besoins, catalogue] = await Promise.all([listerBesoins(payload), lireCatalogue(payload)]);
  const anciens = prixARevoir(catalogue, jourDe(new Date())).length;
  return (
    <>
      <h1 className="titre-ecran">{BESOINS.titre}</h1>
      {anciens > 0 && <p className="mt-4 flex max-w-[60ch] items-start gap-2 text-halo"><Icone nom="retard" />{PRIX.ancien(anciens)}</p>}
      {besoins.length > 0 ? (
        <div className="mt-4"><Liste besoins={besoins} avecClient /></div>
      ) : (
        <>
          <p className="mt-6 max-w-[45ch] text-lg text-brume">{BESOINS.vide}</p>
          <Link href="/admin/clients?onglet=prospects" className="bouton-plein mt-4" prefetch={false}>{BESOINS.versClients}</Link>
        </>
      )}
      <nav className="outils" aria-label="Outils">
        <Link href="/admin/besoins/prix" className="bouton-verre" prefetch={false}>
          <Icone nom="reglages" />
          {BESOINS.prix}
        </Link>
      </nav>
    </>
  );
}
