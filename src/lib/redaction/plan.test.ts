import { expect, test } from "vitest";
import { texteBrut } from "@/content/articles";
import { modeleACopier } from "./consignes";
import { garderLiens, lirePlan, lireTexte, signalerChiffres, versArticle } from "./plan";

test("un plan en JSON devient un brouillon dans les longueurs, sans repère de recherche ni adresse douteuse", () => {
  const plan = lirePlan("```json\n" + JSON.stringify({
    titre: "Un titre beaucoup trop long pour tenir dans les soixante-dix caractères prévus par le site",
    chapo: "Oui. ".repeat(80),
    categorie: "ia",
    seo: { titre: "", description: "d ".repeat(200) },
    blocs: [{ type: "h2", texte: "**Partie**", elements: [] }, { type: "p", texte: "Un fait 【2†L6-L10】 — vérifié.", elements: [] }, { type: "ul", texte: "", elements: ["un", "deux"] }, { type: "ul", texte: "", elements: [] }],
    sources: [{ titre: "Une", adresse: "https://exemple.fr/a" }, { titre: "Encore", adresse: "https://exemple.fr/a" }, { titre: "Piège", adresse: "javascript:alert(1)" }],
    aVerifier: ["le prix"],
  }) + "\n```")!;
  expect(plan.titre.length).toBeLessThanOrEqual(70);
  expect(plan.chapo.length).toBeLessThanOrEqual(220);
  expect(plan.seo.description!.length).toBeLessThanOrEqual(155);
  expect(plan.blocs).toEqual([{ h2: "Partie" }, { p: "Un fait, vérifié." }, { ul: ["un", "deux"] }]);
  expect(plan.sources).toEqual([{ titre: "Une", adresse: "https://exemple.fr/a" }]);
  const article = versArticle(plan, "web", "assiste");
  expect(article).toMatchObject({ categorie: "ia", relu: false, _status: "draft", origine: "assiste" });
});

test("le format de l'ancien Lablog se lit encore", () => {
  const plan = lirePlan(JSON.stringify({ title: "Ancien", excerpt: "Accroche.", category: "tech", blocks: [{ type: "p", text: "Bonjour." }, { type: "ul", items: ["a"] }] }));
  expect(plan).toMatchObject({ titre: "Ancien", chapo: "Accroche.", categorie: "tech", blocs: [{ p: "Bonjour." }, { ul: ["a"] }] });
  expect(lirePlan("{ pas du JSON")).toBeNull();
  expect(lirePlan('{"titre":"Vide"}')).toBeNull();
});

test("un texte en Markdown garde ses mots, ses listes, son gras et ses sources", () => {
  const plan = lireTexte(`# Mon titre\n\nPremière phrase. **Important** ici.\n\n## Partie\n- un\n- deux\n\n1. d'abord\n2. ensuite\n\n> Une citation\n\n### Détail\nFin.\n\n## Sources\n- [Insee](https://www.insee.fr/fr/x)\n- Le Monde : https://lemonde.fr/y`)!;
  expect(plan.titre).toBe("Mon titre");
  expect(plan.chapo).toBe("Première phrase. Important ici.");
  expect(plan.blocs).toEqual([{ p: "Première phrase. **Important** ici." }, { h2: "Partie" }, { ul: ["un", "deux"] }, { ol: ["d'abord", "ensuite"] }, { citation: "Une citation" }, { h3: "Détail" }, { p: "Fin." }]);
  expect(plan.sources).toEqual([{ titre: "Insee", adresse: "https://www.insee.fr/fr/x" }, { titre: "Le Monde", adresse: "https://lemonde.fr/y" }]);
  const { corps } = versArticle(plan, "web", "ecrit") as unknown as { corps: { root: Parameters<typeof texteBrut>[0] } };
  expect(texteBrut(corps.root)).toContain("Important ici.");
  expect(JSON.stringify(corps.root)).toContain('"text":"Important","format":1');
});

test("un texte sans aucune marque retrouve son titre et ses parties", () => {
  const plan = lireTexte("Le titre de l'article\n\nUn premier paragraphe.\nSur deux lignes.\n\nUne partie\n\nLa suite, avec une phrase complète.")!;
  expect(plan.titre).toBe("Le titre de l'article");
  expect(plan.blocs).toEqual([{ p: "Un premier paragraphe. Sur deux lignes." }, { h2: "Une partie" }, { p: "La suite, avec une phrase complète." }]);
});

test("un lien inventé par l'IA redevient du texte", () => {
  const plan = lireTexte("# T\n\nVoir [mes sites](/sites-web) et [ceci](https://faux.exemple/x).")!;
  expect(garderLiens(plan, ["/sites-web"]).blocs).toEqual([{ p: "Voir [mes sites](/sites-web) et ceci." }]);
});

test("le modèle à copier ne montre rien de privé et demande du JSON", () => {
  expect(modeleACopier).toContain('"blocs"');
  expect(modeleACopier).not.toMatch(/gsk_|@/);
});

test("un chiffre absent de la recherche est signalé, les autres passent", () => {
  const plan = lireTexte("# T\n\nEn 2026, 40 000 mutations sont lues en 3 étapes.\n\nIl a détecté 92 % des régions.")!;
  const strict = signalerChiffres(plan, "- 40\u202f000 mutations, 2026 | Titre | https://exemple.fr/92x");
  expect(strict.blocs[0]).toEqual({ p: "En 2026, 40 000 mutations sont lues en 3 étapes." });
  expect(strict.blocs[1]).toEqual({ p: "Il a détecté 92 % des régions. [À VÉRIFIER : 92 %]" });
  expect(strict.aVerifier).toHaveLength(1);
});
