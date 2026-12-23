import { Logo } from "@/components/ui/logo";

/** Page de connexion et création du compte. */
export function Marque() {
  return (
    <div className="marque">
      <Logo className="h-14 w-auto text-aube" />
      <p className="text-3xl font-bold">Mon site</p>
    </div>
  );
}

/** Coin de l'en-tête : ramène au tableau de bord. */
export function Icone() {
  return <Logo className="h-6 w-auto text-aube" />;
}
