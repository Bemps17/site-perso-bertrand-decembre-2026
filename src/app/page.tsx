import { Contact } from "@/components/contact/contact";
import { Logo } from "@/components/ui/logo";
import { pageProvisoire } from "@/content/site";
import { Scene } from "@/scene/scene";

export default function Accueil() {
  return (
    <main className="flex min-h-svh flex-col px-5 py-6 md:px-12 md:py-10">
      <Scene />
      <Logo className="h-8 w-auto self-start md:h-10" />
      <div className="mt-[9svh]">
        <h1 className="titre">{pageProvisoire.titre}</h1>
        <p className="mt-6 text-xl md:text-2xl">{pageProvisoire.texte}</p>
        <p className="mt-2 text-lg text-brume">{pageProvisoire.etat}</p>
        <div className="mt-8">
          <Contact emplacement="hero" />
        </div>
      </div>
    </main>
  );
}
