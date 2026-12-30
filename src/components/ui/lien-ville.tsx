import { site } from "@/content/site";

/** Le nom de la ville, souligné : il ouvre la carte dans un nouvel onglet. */
export function LienVille() {
  const { nom, carte, titre } = site.lieu;
  return (
    <a href={carte} target="_blank" rel="noopener noreferrer" title={titre} className="whitespace-nowrap underline decoration-aube decoration-2 underline-offset-4 hover:text-aube">
      {nom}
    </a>
  );
}
