import { expect, test } from "vitest";
import { texteRiche } from "@/content/articles";
import { versBlocs } from "./blocs";

test("un article lu puis renvoyé tel quel ne perd rien", () => {
  const depart = texteRiche([{ h2: "Une partie" }, { p: "Un **mot** et [un lien](/devis)." }, { ul: ["un", "**deux**"] }, { ol: ["a"] }, { h3: "Détail" }, { citation: "Dit." }, { encadre: "À retenir" }]);
  expect(versBlocs(depart)).toEqual([
    { type: "h2", texte: "Une partie" },
    { type: "p", texte: "Un **mot** et [un lien](/devis)." },
    { type: "ul", elements: ["un", "**deux**"] },
    { type: "ol", elements: ["a"] },
    { type: "h3", texte: "Détail" },
    { type: "citation", texte: "Dit." },
    { type: "encadre", texte: "À retenir" },
  ]);
});
