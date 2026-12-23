import type { ReactNode } from "react";
import { Contact } from "@/components/contact/contact";
import { fin } from "@/content/accueil";
import { BarreContact } from "./barre-contact";
import { Entete } from "./entete";

/** Une page sans décor 3D. L'invitation reprend la fin de l'accueil ; un formulaire s'en passe. */
export function PageSimple({ invitation = true, children }: { invitation?: boolean; children: ReactNode }) {
  return (
    <>
      <div className="px-5 pt-6 md:px-12 md:pt-10">
        <Entete />
      </div>
      <main className="overflow-x-clip px-5 pt-14 md:px-12 md:pt-20">
        {children}
        {invitation && <Invitation />}
      </main>
      {invitation && <BarreContact />}
    </>
  );
}

function Invitation() {
  return (
    <section className="horizon -mx-5 mt-28 px-5 pt-28 pb-40 md:-mx-12 md:mt-40 md:px-12 md:pt-40 md:pb-80">
      <h2 className="titre max-w-[11ch]">{fin.titre}</h2>
      <p className="mt-6 text-xl md:text-2xl">{fin.texte}</p>
      <div className="mt-8">
        <Contact emplacement="fin_page" />
      </div>
    </section>
  );
}
