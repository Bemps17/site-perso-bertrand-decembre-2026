import { Link } from "@payloadcms/ui";
import type { ServerProps } from "payload";
import { etatDouble } from "@/cms/double-authentification";
import { SECURITE } from "@/content/admin/acces";
import { DEMANDES } from "@/content/admin/demandes";
import { listerDemandes } from "@/lib/contact/demandes";
import { FicheDemande } from "./fiche-demande";
import { Icone, type NomIcone } from "./icone";

const RACCOURCIS: readonly { href: string; icone: NomIcone; titre: string; texte: string }[] = [
  { href: "/admin/collections/realisations/create", icone: "ajouter", titre: "Ajouter une réalisation", texte: "Un nom, quelques phrases, deux captures." },
  { href: "/admin/globals/textes", icone: "modifier", titre: "Modifier un texte", texte: "La page d’accueil et les questions." },
  { href: "/admin/globals/tarifs", icone: "tarifs", titre: "Changer un prix", texte: "Prix de départ et options." },
  { href: "/admin/collections/articles/create", icone: "blog", titre: "Écrire un article", texte: "Pour le blog. Il reste en brouillon tant que vous ne le publiez pas." },
  { href: "/admin/collections/images/create", icone: "images", titre: "Ajouter une image", texte: "Depuis le téléphone ou l’ordinateur." },
];

export async function TableauDeBord({ payload, user }: ServerProps) {
  const [demandes, aEffacer, double] = await Promise.all([
    listerDemandes(payload, "a-traiter"),
    listerDemandes(payload, "a-effacer"),
    user ? etatDouble(payload, user.id) : undefined,
  ]);
  const prenom = user && "nom" in user ? user.nom : undefined;
  const [premiere] = demandes;

  return (
    <div className="ecran-maison">
      <h1 className="titre-ecran">Bonjour{prenom ? ` ${prenom}` : ""}</h1>
      {double && !double.active && (
        <Link href="/admin/securite" className="rappel-securite" prefetch={false}>
          <Icone nom="securite" className="size-6 text-aube" />
          <span>
            <span className="block text-lg font-semibold">{SECURITE.rappelTitre}</span>
            <span className="block text-brume">{SECURITE.rappelTexte}</span>
          </span>
        </Link>
      )}
      {aEffacer.length > 0 && (
        <Link href="/admin/demandes?etat=a-effacer" className="rappel-securite" prefetch={false}>
          <Icone nom="supprimer" className="size-6 text-aube" />
          <span>
            <span className="block text-lg font-semibold">{DEMANDES.rappelTitre(aEffacer.length)}</span>
            <span className="block text-brume">{DEMANDES.rappelTexte}</span>
          </span>
        </Link>
      )}
      <div className="mt-8 grid gap-x-16 gap-y-12 lg:grid-cols-[3fr_2fr]">
        <section aria-labelledby="a-traiter">
          <h2 id="a-traiter" className="text-xl font-semibold">
            {demandes.length === 0 ? "Aucune demande en attente" : demandes.length === 1 ? "Une demande vous attend" : `${demandes.length} demandes vous attendent`}
          </h2>
          {premiere ? (
            <>
              <ul>
                <FicheDemande demande={premiere} principale />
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
