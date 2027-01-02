import { Link } from "@payloadcms/ui";
import { after } from "next/server";
import type { ServerProps } from "payload";
import { etatDouble } from "@/cms/double-authentification";
import { SECURITE } from "@/content/admin/acces";
import { LIEN } from "@/content/admin/besoins";
import { CLIENTS } from "@/content/admin/clients";
import { DEMANDES } from "@/content/admin/demandes";
import { DOCUMENTS } from "@/content/admin/documents";
import { ADMIN_AVIS } from "@/content/avis";
import { ADMIN_ESPACE } from "@/content/espace";
import { ATTENTE } from "@/content/ia";
import { cheminAdmin, lireAttente } from "@/lib/ia/attente";
import { lireEnAttente } from "@/lib/avis/avis";
import { lireRemplis } from "@/lib/besoins/liens";
import { compterClients, fichesDesDemandes } from "@/lib/clients/fiches";
import { listerDemandes } from "@/lib/contact/demandes";
import { garderPdfs } from "@/lib/documents/copies";
import { bilan } from "@/lib/documents/documents";
import { lireNouveaux } from "@/lib/espace/echanges";
import { FicheDemande } from "./fiche-demande";
import { Icone, type NomIcone } from "./icone";

type Lien = { href: string; icone: NomIcone; titre: string; texte: string };

const RACCOURCIS: readonly Lien[] = [
  { href: "/admin/clients/nouveau", icone: "nouveau-client", titre: "Ajouter un client", texte: "Un nom suffit pour commencer." },
  { href: "/admin/documents/nouveau", icone: "devis", titre: DOCUMENTS.raccourci, texte: DOCUMENTS.raccourciTexte },
  { href: "/admin/collections/realisations/create", icone: "ajouter", titre: "Ajouter une réalisation", texte: "Un nom, quelques phrases, deux captures." },
  { href: "/admin/globals/textes", icone: "modifier", titre: "Modifier un texte", texte: "La page d’accueil et les questions." },
  { href: "/admin/globals/tarifs", icone: "tarifs", titre: "Changer un prix", texte: "Prix de départ et options." },
  { href: "/admin/collections/articles/create", icone: "blog", titre: "Écrire un article", texte: "Pour le blog. Il reste en brouillon tant que vous ne le publiez pas." },
  { href: "/admin/collections/images/create", icone: "images", titre: "Ajouter une image", texte: "Depuis le téléphone ou l’ordinateur." },
];

export async function TableauDeBord({ payload, user }: ServerProps) {
  after(() => garderPdfs(payload));
  const [demandes, aEffacer, clients, { enRetard }, nouveaux, avis, remplis, brouillons, double] = await Promise.all([
    listerDemandes(payload, "a-traiter"),
    listerDemandes(payload, "a-effacer"),
    compterClients(payload),
    bilan(payload),
    lireNouveaux(payload, 5),
    lireEnAttente(payload),
    lireRemplis(payload),
    lireAttente(payload),
    user ? etatDouble(payload, user.id) : undefined,
  ]);
  const prenom = user && "nom" in user ? user.nom : undefined;
  const [premiere] = demandes;
  const fiche = premiere && (await fichesDesDemandes(payload, [`${premiere.sorte}-${premiere.id}`])).get(`${premiere.sorte}-${premiere.id}`);
  const rappels: Lien[] = [];
  if (double && !double.active) rappels.push({ href: "/admin/securite", icone: "securite", titre: SECURITE.rappelTitre, texte: SECURITE.rappelTexte });
  for (const n of nouveaux)
    rappels.push({ href: `/admin/clients/${n.client}/espace`, icone: "whatsapp", titre: ADMIN_ESPACE.rappel(n.nom, n.messages > 0), texte: ADMIN_ESPACE.nouveaux(n.messages, n.fichiers) });
  for (const b of remplis) rappels.push({ href: `/admin/besoins/${b.id}`, icone: "besoins", titre: LIEN.rappel(b.nom), texte: LIEN.rappelTexte });
  for (const a of avis) rappels.push({ href: `/admin/clients/${a.client}/espace#avis`, icone: "avis", titre: ADMIN_AVIS.rappel(a.nom, a.avis), texte: ADMIN_AVIS.rappelTexte(a.avis) });
  if (clients.aFaire > 0) rappels.push({ href: "/admin/clients?onglet=a-faire", icone: "clients", titre: CLIENTS.rappel(clients.aFaire), texte: CLIENTS.rappelTexte });
  if (enRetard > 0) rappels.push({ href: "/admin/documents", icone: "retard", titre: DOCUMENTS.rappel(enRetard), texte: DOCUMENTS.rappelTexte });
  if (aEffacer.length > 0) rappels.push({ href: "/admin/demandes?etat=a-effacer", icone: "supprimer", titre: DEMANDES.rappelTitre(aEffacer.length), texte: DEMANDES.rappelTexte });
  if (clients.aEffacer > 0) rappels.push({ href: "/admin/clients?onglet=a-effacer", icone: "supprimer", titre: CLIENTS.rappelEffacer(clients.aEffacer), texte: CLIENTS.rappelEffacerTexte });

  return (
    <div className="ecran-maison">
      <h1 className="titre-ecran">Bonjour{prenom ? ` ${prenom}` : ""}</h1>
      {rappels.map((r) => (
        <Link key={r.href} href={r.href} className="rappel-securite" prefetch={false}>
          <Icone nom={r.icone} className="size-6 text-aube" />
          <span>
            <span className="block text-lg font-semibold">{r.titre}</span>
            <span className="block text-brume">{r.texte}</span>
          </span>
        </Link>
      ))}
      {brouillons.length > 0 && (
        <section aria-labelledby="brouillons-ia" className="mt-8">
          <h2 id="brouillons-ia" className="flex items-center gap-3 text-xl font-semibold">
            <Icone nom="ia" className="size-6 text-aube" />
            {ATTENTE.titre(brouillons.length)}
          </h2>
          <ul className="mt-3 divide-y divide-white/15 border-y border-white/15">
            {brouillons.map((b) => (
              <li key={cheminAdmin(b)}>
                <Link href={cheminAdmin(b)} className="raccourci" prefetch={false}>
                  <Icone nom="modifier" className="size-6 text-aube" />
                  <span>
                    <span className="block text-lg font-semibold">{b.titre}</span>
                    <span className="block text-brume">{ATTENTE.ou[b.ou]}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="a-traiter">
          <h2 id="a-traiter" className="text-xl font-semibold">
            {demandes.length === 0 ? "Aucune demande en attente" : demandes.length === 1 ? "Une demande vous attend" : `${demandes.length} demandes vous attendent`}
          </h2>
          {premiere ? (
            <>
              <ul>
                <FicheDemande demande={premiere} principale fiche={fiche} />
              </ul>
              {demandes.length > 1 && (
                <Link href="/admin/demandes" className="lien-fort" prefetch={false}>
                  Voir les {demandes.length} demandes
                </Link>
              )}
            </>
          ) : (
            <p className="mt-3 max-w-[40ch] text-lg text-brume">Dès qu’un visiteur demande un rappel ou un devis, il apparaît ici avec un bouton pour l’appeler.</p>
          )}
        </section>
        <nav aria-label="Raccourcis">
          <ul className="divide-y divide-white/15 border-y border-white/15">
            {RACCOURCIS.map((r) => (
              <li key={r.href}>
                <Link href={r.href} className="raccourci" prefetch={false}>
                  <Icone nom={r.icone} className="size-6 text-aube" />
                  <span>
                    <span className="block text-lg font-semibold">{r.titre}</span>
                    <span className="block text-brume">{r.texte}</span>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </div>
  );
}
