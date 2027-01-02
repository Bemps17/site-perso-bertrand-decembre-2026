import { STATUT } from "@/content/admin/besoins";
import { COMPARATIF, type Famille } from "@/content/besoins/comparatif";
import { COLONNES, POUR_CLAUDE as T } from "@/content/besoins/export";
import { QUESTION } from "@/content/besoins/questions";
import { ecrireCsv } from "@/lib/clients/fichier";
import { jourDe } from "@/lib/clients/regles";
import { nettoyer } from "@/lib/mesure/confidentialite";
import type { Besoin } from "./besoins";
import { famillesPour, type Releves } from "./comparatif";
import type { Projet } from "./moteur";
import { projetsDe } from "./proposition";
import { enClair, questionsPosees } from "./saisie";
import { CHOIX, OPTIONS, QUESTIONS, SOLUTIONS, type Reponses } from "./valeurs";

export type AExporter = Pick<Besoin, "reference" | "statut" | "reponses" | "resultat" | "proposition" | "modifieLe"> & { /** Ne sort jamais : sert à effacer ces mots des textes libres. */ noms: string[] };

/** Un client peut s'appeler « Logo » ou « Boutique » : nos propres codes ne se remplacent pas. */
const CODES_FIXES = new Set<string>([...Object.values(CHOIX).flat(), ...SOLUTIONS, ...OPTIONS]);
const echapper = (mot: string) => mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Ni e-mail, ni téléphone, ni le nom du client s'il l'a écrit dans une réponse. Un autre nom, qu'on ne connaît pas, peut rester. */
export function anonymiser<V>(valeur: V, noms: readonly string[]): V {
  const mots = noms.map((n) => n.trim()).filter((n) => n.length > 2).sort((a, b) => b.length - a.length);
  const filtre = mots.length > 0 && new RegExp(`(?<![\\p{L}\\p{N}])(?:${mots.map(echapper).join("|")})(?![\\p{L}\\p{N}])`, "giu");
  const passer = (v: unknown): unknown => {
    if (typeof v === "string" && CODES_FIXES.has(v)) return v;
    if (typeof v === "string") return nettoyer(filtre ? v.replace(filtre, "[nom]") : v);
    if (Array.isArray(v)) return v.map(passer);
    return v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([c, x]) => [c, passer(x)])) : v;
  };
  return passer(valeur) as V;
}

/** Les notes de Bertrand n'en font pas partie. */
const sortir = (b: AExporter) => anonymiser({ reference: b.reference, statut: b.statut, modifieLe: jourDe(b.modifieLe), reponses: b.reponses, resultat: b.resultat, proposition: b.proposition }, b.noms);
type Sorti = ReturnType<typeof sortir>;

const enEuros = (c: number) => (c / 100).toLocaleString("fr-FR", { minimumFractionDigits: c % 100 ? 2 : 0 }).replace(/\s/g, " ");
const euros = (c: number | null) => (c === null ? "à vérifier" : `${enEuros(c)} €`);
/** Sur une ligne : un retour dans un texte de client casserait la mise en page. */
const plat = (t: string) => t.replace(/\s+/g, " ").trim();
const puces = (l: readonly string[]) => l.map((t) => `- ${plat(t)}`);

function projet(p: Projet, titre: string): string[] {
  const tarifs = p.tarifs.flatMap((t) => t.choix.map((c) => `${p.tarifs.length > 1 ? `${t.nom}, ` : ""}${c.nom} : ${c.prix === null ? "à chiffrer" : `${c.aPartirDe ? "dès " : ""}${euros(c.prix)}`}`));
  const couts = p.couts.flatMap((l) => l.choix.map((c) => `${c.nom} : ${c.premiereAnnee === null || c.suivantes === null ? "à vérifier" : `${euros(c.premiereAnnee)} la première année, puis ${euros(c.suivantes)} par an${c.taxe ? ` ${c.taxe}` : ""}`}${c.note ? ` (${c.note})` : ""}`));
  return [
    `#### ${titre} : ${p.nom}`, "", ...puces([`Pourquoi : ${p.pourquoi.join(" ")}`, `Outils : ${p.outils.join(", ")}`]),
    ...puces(tarifs.map((t) => `Mon tarif. ${t}`)), ...puces(couts.map((c) => `Coût pour le client. ${c}`)),
    ...puces(p.limites.map((l) => `Limite : ${l}`)), ...puces(p.alertes.map((a) => `Alerte : ${a}`)), "",
  ];
}

const reponses = (r: Reponses) => [
  ...(r.libre?.trim() ? [`- ${T.libre} : « ${plat(r.libre)} »`] : []),
  ...questionsPosees(r).map((q) => { const dit = plat(enClair(r, q)); return `- ${QUESTION[q]} ${dit ? `« ${dit} »` : T.sansReponse}`; }),
];

function un(b: Sorti): string[] {
  const r = b.resultat;
  const titres = r ? [...r.etapes.map((_, i) => (r.etapes.length > 1 ? `Étape ${i + 1}` : "Conseillé")), "Alternative"] : [];
  const gardes = b.proposition?.projets.filter((p) => p.garde && p.nom) ?? [];
  return [
    `## ${b.reference} (${STATUT[b.statut].toLowerCase()})`, "", T.reponses, "", ...reponses(b.reponses), "",
    T.projets, "", ...(!r ? [T.pasFini, ""] : r.etapes.length === 0 ? [T.aucun, ...puces(r.motifs), ""] : projetsDe(r).flatMap((p, i) => projet(p, titres[i]!))),
    ...(r?.pack ? [T.pack(r.pack.nom), "", ...puces(r.pack.inclus), `- Mon tarif : ${r.pack.parMois === null ? "à chiffrer" : `${euros(r.pack.parMois)} par mois`}`, ""] : []),
    ...(r && r.aClarifier.length > 0 ? [T.clarifier, "", ...puces(r.aClarifier), ""] : []),
    ...(r && r.aPrevoir.length > 0 ? [T.prevoir, "", ...puces(r.aPrevoir), ""] : []),
    ...(gardes.length > 0 ? [T.proposition, "", ...gardes.map((p) => `- ${plat(p.nom)} : ${p.prix === null ? "à chiffrer" : euros(p.prix)}`), ""] : []),
  ];
}

const comparatif = (familles: readonly Famille[], releves: Releves) => familles.flatMap((f) => [
  `### ${f.titre}`, "",
  ...f.fournisseurs.map((x) => `- ${x.nom} (${x.pays}). Pour : ${x.plus.join(" ; ")}. Contre : ${x.moins.join(" ; ")}. Prix : ${releves[x.cle] ? `${plat(releves[x.cle]!.prix)}, relevé le ${releves[x.cle]!.le}` : "à vérifier"}. ${x.site}`), "",
]);

/** Le texte à coller dans Claude ou une autre IA. */
export function pourClaude(besoins: readonly AExporter[], releves: Releves): string {
  const seul = besoins.length === 1 ? besoins[0]!.resultat : null;
  const familles = seul && famillesPour(seul).length > 0 ? famillesPour(seul) : COMPARATIF;
  return [
    T.titre(besoins.length), "", T.contexte, "", T.demandeTitre, "", ...T.demande.map((d, i) => `${i + 1}. ${d}`), "", T.prudence, "",
    ...besoins.map(sortir).flatMap(un), T.solutions, "", ...comparatif(familles, releves),
  ].join("\n").trimEnd() + "\n";
}

export const enJson = (besoins: readonly AExporter[], releves: Releves) => JSON.stringify({ questions: QUESTION, besoins: besoins.map(sortir), prixReleves: releves }, null, 2);

/** Une ligne par questionnaire, une colonne par question. Excel l'ouvre directement. */
export function enCsv(besoins: readonly AExporter[]): string {
  const C = COLONNES;
  const montant = (c: number | null) => (c === null ? "" : String(c / 100).replace(".", ","));
  const entete = [C.reference, C.statut, C.modifie, C.libre, ...QUESTIONS.map((q) => QUESTION[q]), C.conseille, C.etapes, C.alternative, C.tarif, C.clarifier, C.proposition, C.prix];
  const lignes = besoins.map(sortir).map((b) => {
    const posees = questionsPosees(b.reponses);
    const gardes = b.proposition?.projets.filter((p) => p.garde && p.nom) ?? [];
    const connus = b.resultat?.etapes.flatMap((p) => p.tarifs.flatMap((t) => t.choix.filter((c) => c.prix !== null).map((c) => `${t.nom}, ${c.nom} : ${c.aPartirDe ? "dès " : ""}${montant(c.prix)}`))) ?? [];
    return [
      b.reference, STATUT[b.statut], b.modifieLe, b.reponses.libre ?? "", ...QUESTIONS.map((q) => (posees.includes(q) ? enClair(b.reponses, q) : "")),
      b.resultat?.conseille?.nom, b.resultat?.etapes.map((p) => p.nom).join(" ; "), b.resultat?.alternative?.nom, connus.join(" ; "), b.resultat?.aClarifier.join(" ; "),
      gardes.map((p) => p.nom).join(" ; "), gardes.map((p) => montant(p.prix) || "à chiffrer").join(" ; "),
    ];
  });
  return ecrireCsv([entete, ...lignes]);
}
