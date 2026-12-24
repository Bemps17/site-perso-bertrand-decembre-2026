import { blog } from "@/content/articles";

export function Credit({ nom, lien }: { nom?: string | null; lien?: string | null }) {
  if (!nom) return null;
  return (
    <figcaption className="mt-3 text-base text-brume">
      {blog.credit}{" "}
      {lien ? (
        <a href={lien} className="underline underline-offset-4">
          {nom}
        </a>
      ) : (
        nom
      )}
    </figcaption>
  );
}
