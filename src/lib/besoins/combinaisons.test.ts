import { describe, expect, it } from "vitest";
import { CATALOGUE } from "@/content/besoins/catalogue";
import { ALERTE } from "@/content/besoins/resultat";
import { recommander } from "./moteur";
import { VIDE } from "./saisie";
import { CHOIX, type Reponses } from "./valeurs";

/** Toutes les façons de répondre à une question : rien, chaque case seule, et chaque mélange de cases qui vont ensemble. */
function toutes<T extends string>(choix: readonly T[], seules: readonly string[] = ["non", "aucune", "ne-sait-pas"]): T[][] {
  const libres = choix.filter((c) => !seules.includes(c));
  const melanges = Array.from({ length: 2 ** libres.length }, (_, n) => libres.filter((_, i) => n & (1 << i)));
  return [...melanges, ...choix.filter((c) => seules.includes(c)).map((c) => [c])];
}

/** Les règles du brief, réécrites à part, sans regarder le moteur : les deux doivent toujours tomber d'accord. */
function attendu(r: Reponses): { etapes: string[]; conseille: string | null; alternative: string | null } {
  const a = (q: readonly string[], ...v: string[]) => v.some((x) => q.includes(x));
  const options = (a(r.rdv, "une-personne", "plusieurs") ? "+RDV" : "") + (a(r.paiement, "prestation") ? "+PAIEMENT" : "");
  const entreprise = r.gestion.filter((g) => g === "client" || g === "associe" || g === "salarie").length;
  const personnes = entreprise + (a(r.gestion, "prestataire") ? 1 : 0);
  const presqueJamais = r.frequence.join() === "presque-jamais";
  const modifiable = entreprise > 0 && (a(r.frequence, "par-mois", "par-semaine") || (personnes >= 2 && !presqueJamais));
  const vitrine = modifiable ? "VITRINE_MODIFIABLE" : "VITRINE_FIXE";
  const outil = a(r.temps.choix, "devis", "factures", "chantiers", "demandes") ? ["OUTIL_SUR_MESURE"] : [];
  if (a(r.donnees, "sante") || (a(r.connexion, "dossier") && a(r.paiement, "catalogue"))) return { etapes: [], conseille: null, alternative: null };
  if (a(r.connexion, "dossier")) return { etapes: [vitrine + options, "ESPACE_CLIENT", ...outil], conseille: "ESPACE_CLIENT", alternative: null };
  if (a(r.paiement, "catalogue")) {
    const simple = r.produits?.nombre === "1-10" && !r.produits.stock && !r.produits.livraison;
    return { etapes: ["BOUTIQUE" + options, ...outil], conseille: "BOUTIQUE" + options, alternative: simple ? "VITRINE_FIXE" + options.replace("+PAIEMENT", "") + "+PAIEMENT" : null };
  }
  return { etapes: [vitrine + options, ...outil], conseille: vitrine + options, alternative: (modifiable ? "VITRINE_FIXE" : "VITRINE_MODIFIABLE") + options };
}

type P = { solution: string; options: readonly string[] };
const code = (p: P) => p.solution + p.options.map((o) => o.replace("OPTION_", "+")).join("");

describe("toutes les combinaisons qui décident du projet", () => {
  it("donnent le projet prévu par les règles, sans exception", () => {
    const produits: Reponses["produits"][] = [undefined, { nombre: "1-10", stock: false, livraison: false }, { nombre: "1-10", stock: true, livraison: false }, { nombre: "1-10", stock: false, livraison: true }, { nombre: "11-100", stock: false, livraison: false }];
    const taches: Reponses["temps"]["choix"][] = [[], ["devis"]];
    const ecarts: unknown[] = [];
    let n = 0;
    for (const frequence of toutes(CHOIX.frequence)) for (const gestion of toutes(CHOIX.gestion)) for (const rdv of toutes(CHOIX.rdv)) for (const paiement of toutes(CHOIX.paiement))
      for (const connexion of toutes(CHOIX.connexion)) for (const donnees of [["coordonnees"], ["sante", "documents"]] as Reponses["donnees"][]) for (const p of paiement.includes("catalogue") ? produits : [undefined]) for (const choix of taches) {
        const r: Reponses = { ...VIDE, frequence, gestion, rdv, paiement, connexion, donnees, temps: { choix, texte: "" }, ...(p && { produits: p }) };
        const { etapes, conseille, alternative } = recommander(r, CATALOGUE);
        const a = attendu(r);
        const obtenu = [etapes.map(code).join(" > "), conseille && code(conseille), alternative && code(alternative)];
        if (obtenu.join("|") !== [a.etapes.join(" > "), a.conseille, a.alternative].join("|") && ecarts.length < 5) ecarts.push({ r, obtenu, a });
        n++;
      }
    expect(ecarts).toEqual([]);
    expect(n).toBeGreaterThan(400_000);
  }, 60_000);

  it("« un outil seulement » donne toujours l'outil, et coché avec le reste il s'ajoute à la fin", () => {
    for (const but of toutes(CHOIX.but, [])) for (const rdv of toutes(CHOIX.rdv)) for (const connexion of toutes(CHOIX.connexion)) for (const choix of [[], ["devis"]] as Reponses["temps"]["choix"][]) {
      const r: Reponses = { ...VIDE, but, rdv, connexion, donnees: ["coordonnees"], temps: { choix, texte: "" } };
      const { etapes, alternative } = recommander(r, CATALOGUE);
      const seul = but.join() === "outil";
      const veut = seul || but.includes("outil") || choix.length > 0;
      expect(etapes.map(code)).toEqual(seul ? ["OUTIL_SUR_MESURE"] : [...attendu({ ...r, temps: { choix: [], texte: "" } }).etapes, ...(veut ? ["OUTIL_SUR_MESURE"] : [])]);
      if (seul) expect(alternative).toBeNull();
    }
  });

  it("les autres réponses ne changent jamais le projet, et chaque total se recompte", () => {
    for (const existant of toutes(CHOIX.existant, ["rien"])) for (const creation of CHOIX.creation) for (const parMois of CHOIX.parMois) for (const futur of CHOIX.futur) {
      const r: Reponses = { ...VIDE, existant, budget: { creation, parMois }, futur: { choix: [futur], texte: "" }, rdv: ["une-personne"] };
      const { conseille: c, alternative } = recommander(r, CATALOGUE);
      expect([c && code(c), alternative && code(alternative)]).toEqual(["VITRINE_FIXE+RDV", "VITRINE_MODIFIABLE+RDV"]);
      // 750 € + 250 € = 1 000 € : seul un budget sous 500 € est trop court.
      expect(c!.alertes.includes(ALERTE.budgetCreation)).toBe(creation === "moins-500");
      expect(c!.total.TTC).toEqual(existant.includes("adresse") ? { premiereAnnee: 0, suivantes: 0 } : { premiereAnnee: 5_99, suivantes: 9_35 });
      // OVHcloud, et le nom de domaine s'il n'en a pas. 86,26 € par an dépassent « 0 € par mois », pas « 10 € par mois ».
      expect(alternative!.total.TTC.suivantes).toBe(86_26 + (existant.includes("adresse") ? 0 : 9_35));
      expect(alternative!.alertes.includes(ALERTE.budgetMois)).toBe(parMois === "0");
    }
  });
});
