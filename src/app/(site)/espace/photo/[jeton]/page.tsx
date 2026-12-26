import type { Metadata } from "next";
import { EnvoyerPhoto } from "@/components/ia/envoyer-photo";
import { PageSimple } from "@/components/page/page-simple";
import { PHOTO } from "@/content/ia";
import { ouvrirPayload } from "@/lib/espace/base";
import { lienPhotoValable } from "@/lib/ia/acces";

export const metadata: Metadata = { title: PHOTO.titre, robots: { index: false, follow: false } };

/** Ouvrir la page n'use pas le lien : seul l'envoi l'éteint. */
export default async function PagePhoto({ params }: { params: Promise<{ jeton: string }> }) {
  const { jeton } = await params;
  const valable = await lienPhotoValable(await ouvrirPayload(), jeton);
  return (
    <PageSimple invitation={false}>
      <div className="mx-auto max-w-xl pb-28">
        {valable ? (
          <EnvoyerPhoto jeton={jeton} />
        ) : (
          <>
            <h1 className="titre-section">{PHOTO.perimeTitre}</h1>
            <p className="mt-5 text-xl text-pretty">{PHOTO.perime}</p>
          </>
        )}
      </div>
    </PageSimple>
  );
}
