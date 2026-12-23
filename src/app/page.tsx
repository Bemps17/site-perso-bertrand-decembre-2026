import { Logo } from "@/components/ui/logo";
import { pageProvisoire } from "@/content/site";

export default function Accueil() {
  return (
    <main className="relative isolate flex min-h-svh flex-col overflow-hidden px-5 py-6 md:px-12 md:py-10">
      <div className="aube-fixe -z-10" aria-hidden="true" />
      <Logo className="h-8 w-auto self-start md:h-10" />
      <div className="mt-[16svh]">
        <h1 className="titre">{pageProvisoire.titre}</h1>
        <p className="mt-6 text-xl md:text-2xl">{pageProvisoire.texte}</p>
        <p className="mt-2 text-lg text-brume">{pageProvisoire.etat}</p>
      </div>
    </main>
  );
}
