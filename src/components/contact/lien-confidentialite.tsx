import { contact } from "@/content/contact";

/** Sous chaque formulaire. Nouvel onglet : la saisie en cours n'est pas perdue. */
export function LienConfidentialite() {
  return (
    <a
      href="/confidentialite"
      target="_blank"
      className="inline-flex min-h-11 items-center text-brume underline underline-offset-4"
    >
      {contact.confidentialite}
      <span className="sr-only">{contact.nouvelOnglet}</span>
    </a>
  );
}
