import { lireTextes } from "@/content/accueil/lire";

export async function Bertrand() {
  const { bertrand } = await lireTextes();
  return (
    <section className="grid gap-8 px-5 py-24 md:grid-cols-[2fr_3fr] md:gap-16 md:px-12 md:py-36">
      <h2 className="titre-section">{bertrand.titre}</h2>
      <p className="max-w-[46ch] text-2xl leading-relaxed text-pretty md:text-3xl md:leading-relaxed">{bertrand.texte}</p>
    </section>
  );
}
