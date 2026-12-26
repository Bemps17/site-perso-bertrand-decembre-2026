import type { Noeud } from "@/content/articles";

export type BlocLu = { type: "p" | "h2" | "h3" | "ul" | "ol" | "citation" | "encadre" | "image"; texte?: string; elements?: string[] };

/** L'inverse de `texteRiche` : gras et liens redeviennent `**mots**` et `[mots](adresse)`. */
function phrase(n: Noeud): string {
  if (typeof n.text === "string") return Number(n.format) & 1 ? `**${n.text}**` : n.text;
  if (n.type === "linebreak") return " ";
  const dedans = (n.children ?? []).map(phrase).join("");
  const url = (n.fields as { url?: string } | undefined)?.url;
  return (n.type === "link" || n.type === "autolink") && url ? `[${dedans.replaceAll("**", "")}](${url})` : dedans;
}

export function versBlocs(racine: Noeud): BlocLu[] {
  return (racine.children ?? []).flatMap((n): BlocLu[] => {
    if (n.type === "list") return [{ type: n.listType === "number" ? "ol" : "ul", elements: (n.children ?? []).map(phrase) }];
    if (n.type === "block") return [{ type: "encadre", texte: String((n.fields as { texte?: string }).texte ?? "") }];
    if (n.type === "upload") return [{ type: "image" }];
    const texte = phrase(n);
    if (!texte.trim()) return [];
    return [{ type: n.type === "heading" ? (n.tag === "h3" ? "h3" : "h2") : n.type === "quote" ? "citation" : "p", texte }];
  });
}
