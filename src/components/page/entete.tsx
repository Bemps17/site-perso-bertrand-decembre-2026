import Link from "next/link";
import { Liens } from "@/components/navigation/liens";
import { Logo } from "@/components/ui/logo";
import { navigation } from "@/content/site";

export function Entete() {
  return (
    <header className="flex items-center gap-8">
      <Link href="/" aria-label={navigation.accueil} className="-m-2 p-2">
        <Logo className="h-8 w-auto md:h-10" />
      </Link>
      <Liens />
    </header>
  );
}
