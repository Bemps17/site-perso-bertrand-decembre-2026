import Link from "next/link";
import { Logo } from "@/components/ui/logo";
import { navigation } from "@/content/site";

export function Entete() {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-12 gap-y-2 md:justify-start">
      <Link href="/" aria-label={navigation.accueil} className="-m-2 p-2">
        <Logo className="h-8 w-auto md:h-10" />
      </Link>
      <Liens />
    </header>
  );
}

export function Liens() {
  return (
    <nav aria-label={navigation.nom}>
      <ul className="flex flex-wrap gap-x-6">
        {navigation.liens.map(({ href, texte }) => (
          <li key={href}>
            <Link href={href} className="inline-flex min-h-11 items-center font-semibold hover:text-halo">
              {texte}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}
