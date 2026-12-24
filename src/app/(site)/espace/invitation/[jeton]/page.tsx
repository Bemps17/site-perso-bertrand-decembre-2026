import type { Metadata } from "next";
import Link from "next/link";
import { FormulaireInvitation } from "@/components/espace/acces";
import { PageSimple } from "@/components/page/page-simple";
import { CONNEXION, ESPACE, INVITATION } from "@/content/espace";
import { lireInvitation } from "@/lib/espace/acces";

export const metadata: Metadata = { title: ESPACE.titre, description: ESPACE.description, robots: { index: false, follow: false } };

/** Ouvrir ce lien ne l'use pas : les messageries le visitent pour en faire un aperçu. Seul le formulaire l'éteint. */
export default async function PageInvitation({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const invite = await lireInvitation(jeton);
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-xl pb-28">
        <h1 className="titre-section">{invite ? INVITATION.titre(invite.nom) : INVITATION.perimeeTitre}</h1>
        <p className="mt-5 text-xl text-pretty">{invite ? INVITATION.texte : INVITATION.perimee}</p>
        {invite ? (
          <div className="plaque plaque-espace mt-10">
            <FormulaireInvitation jeton={jeton} nom={invite.nom} email={invite.email ?? ""} />
          </div>
        ) : (
          <Link href="/espace/connexion" prefetch={false} className="bouton-plein mt-8">{CONNEXION.bouton}</Link>
        )}
      </div>
    </PageSimple>
  );
}
