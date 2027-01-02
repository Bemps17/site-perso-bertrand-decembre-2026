"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";
import { EXEMPLE, QUESTION, QUESTIONNAIRE, REPONSE } from "@/content/besoins/questions";
import { cocher, questionsPosees } from "@/lib/besoins/saisie";
import { CHOIX, LIBRE_MAX, type Question, type Reponses } from "@/lib/besoins/valeurs";

type Props = {
  depart: Reponses;
  question: Question;
  /** Faux : rien n'a été écrit. */
  enregistrer: (reponses: Reponses, question: Question) => Promise<boolean>;
  /** Enregistre, puis ouvre la suite. Faux : rien n'a été écrit. */
  terminer: (reponses: Reponses, question: Question) => Promise<boolean>;
  fin: string;
  /** Terminer avant la dernière question. Jamais pour le client seul : son envoi est définitif. */
  finAvant?: boolean;
  note?: string;
  /** Ouvrir directement sur « Expliquez votre besoin ». */
  libreDabord?: boolean;
  children?: ReactNode;
};
const MULTIPLES = ["but", "existant", "frequence", "gestion", "rdv", "paiement", "connexion", "donnees"] as const;
const AVEC_TEXTE = ["outils", "temps", "futur"] as const;
const parmi = <T extends string>(liste: readonly T[], q: string): q is T => (liste as readonly string[]).includes(q);

/** Une question par écran. Chaque changement d'écran enregistre tout. */
export function Questionnaire({ depart, question, enregistrer, terminer, fin, finAvant, note, libreDabord = false, children }: Props) {
  const [r, setR] = useState(depart);
  const [q, setQ] = useState<Question>(question);
  /** Vrai : enregistré ; faux : raté ; vide : rien n'a encore été envoyé. */
  const [ecrit, setEcrit] = useState<boolean>();
  const [libre, setLibre] = useState(libreDabord);
  const [enCours, demarrer] = useTransition();
  const titre = useRef<HTMLHeadingElement>(null);
  const bouge = useRef(false);
  /** Un double appui ne termine qu'une fois. Un appui pendant l'enregistrement précédent compte : les envois passent l'un après l'autre. */
  const termine = useRef(false);

  useEffect(() => {
    if (!bouge.current) return;
    titre.current?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
  }, [q, libre]);

  const liste = questionsPosees(r);
  // « Combien de produits » disparaît si le catalogue n'est plus coché.
  const rang = Math.max(0, liste.indexOf(q));
  const ici = liste[rang]!;

  function envoyer(vers: Question, finir = false) {
    if (finir && termine.current) return;
    termine.current = finir;
    demarrer(async () => {
      const reussi = await (finir ? terminer : enregistrer)(r, vers).catch((erreur: unknown) => {
        // Next annonce un changement de page par une erreur : elle doit passer.
        if (erreur instanceof Error && "digest" in erreur && String(erreur.digest).startsWith("NEXT_REDIRECT")) throw erreur;
        return false;
      });
      if (finir && !reussi) termine.current = false;
      setEcrit(reussi);
    });
  }
  function aller(vers: Question) {
    bouge.current = true;
    setQ(vers);
    envoyer(vers);
  }

  function ouvrirLibre(ouvert: boolean) {
    bouge.current = true;
    setLibre(ouvert);
  }

  const echec = (
    <div role="alert">
      {ecrit === false && !enCours && (
        <div className="grid justify-items-start gap-3">
          <p className="text-lg text-halo">{QUESTIONNAIRE.rate}</p>
          <button type="button" className="bouton-verre" onClick={() => envoyer(ici)}>{QUESTIONNAIRE.reessayer}</button>
        </div>
      )}
    </div>
  );
  const etat = <p role="status" className="text-brume">{enCours ? QUESTIONNAIRE.enCours : ecrit ? QUESTIONNAIRE.enregistre : ""}</p>;

  if (libre)
    return (
      <form
        className="questionnaire"
        onSubmit={(e) => {
          e.preventDefault();
          envoyer(ici, true);
        }}
      >
        {children && <div className="questionnaire-haut">{children}</div>}
        {note && <p className="text-brume">{note}</p>}
        <div>
          <h1 ref={titre} tabIndex={-1}>{QUESTIONNAIRE.libreTitre}</h1>
          <p className="mt-2 text-brume">{QUESTIONNAIRE.libreAide}</p>
        </div>
        <textarea aria-label={QUESTIONNAIRE.libreNom} rows={8} required maxLength={LIBRE_MAX} value={r.libre ?? ""} onChange={(e) => setR({ ...r, libre: e.target.value })} />
        {echec}
        <div className="questionnaire-bas">
          <button type="button" className="bouton-verre" onClick={() => { ouvrirLibre(false); envoyer(ici); }}>{QUESTIONNAIRE.libreRetour}</button>
          <button type="submit" className="bouton-plein" aria-busy={enCours}>{fin}</button>
        </div>
        {etat}
      </form>
    );

  const suivante = liste[rang + 1];
  const plusieurs = ici !== "budget" && ici !== "produits";
  const choix = (k: keyof typeof CHOIX, cochees: readonly string[], changer: (valeur: string, coche: boolean) => void, legende: string, visible = false, une = false) => (
    <fieldset>
      <legend className={visible ? undefined : "sr-only"}>{legende}</legend>
      {CHOIX[k].map((v) => (
        <label key={v} className="questionnaire-choix">
          <input type={une ? "radio" : "checkbox"} name={k} checked={cochees.includes(v)} onChange={(e) => changer(v, e.target.checked)} />
          {(REPONSE[k] as Record<string, string>)[v]}
        </label>
      ))}
    </fieldset>
  );
  const gestion = (nom: "stock" | "livraison") => (
    <label className="questionnaire-choix">
      <input type="checkbox" checked={r.produits?.[nom] ?? false} disabled={!r.produits} onChange={(e) => r.produits && setR({ ...r, produits: { ...r.produits, [nom]: e.target.checked } })} />
      {QUESTIONNAIRE[nom]}
    </label>
  );

  return (
    <form
      className="questionnaire"
      onSubmit={(e) => {
        e.preventDefault();
        if (suivante) aller(suivante);
        else envoyer(ici, true);
      }}
    >
      <div className="questionnaire-haut">
        <p>{QUESTIONNAIRE.rang(rang + 1, liste.length)}</p>
        {children}
      </div>
      <div className="questionnaire-barre" role="progressbar" aria-label={QUESTIONNAIRE.rang(rang + 1, liste.length)} aria-valuemin={1} aria-valuemax={liste.length} aria-valuenow={rang + 1}>
        <span style={{ width: `${((rang + 1) / liste.length) * 100}%` }} />
      </div>
      {note && <p className="text-brume">{note}</p>}
      <div>
        <h1 ref={titre} tabIndex={-1}>{QUESTION[ici]}</h1>
        {plusieurs && <p className="mt-2 text-brume">{QUESTIONNAIRE.plusieurs}</p>}
        <details key={ici}>
          <summary>{QUESTIONNAIRE.exemple}</summary>
          <p className="text-brume">{EXEMPLE[ici]}</p>
        </details>
      </div>

      {parmi(MULTIPLES, ici) && choix(ici, r[ici], (v, c) => setR({ ...r, [ici]: cocher<string>(r[ici], v, c) }), QUESTION[ici])}
      {parmi(AVEC_TEXTE, ici) && (
        <>
          {choix(ici, r[ici].choix, (v, c) => setR({ ...r, [ici]: { ...r[ici], choix: cocher<string>(r[ici].choix, v, c) } }), QUESTION[ici])}
          <label className="text-lg font-semibold">
            {QUESTIONNAIRE.precisions[ici]}
            <textarea key={ici} rows={3} maxLength={1000} value={r[ici].texte} onChange={(e) => setR({ ...r, [ici]: { ...r[ici], texte: e.target.value } })} />
          </label>
        </>
      )}
      {ici === "budget" && (
        <>
          {choix("creation", [r.budget.creation], (v) => setR({ ...r, budget: { ...r.budget, creation: v as Reponses["budget"]["creation"] } }), QUESTIONNAIRE.creation, true, true)}
          {choix("parMois", [r.budget.parMois], (v) => setR({ ...r, budget: { ...r.budget, parMois: v as Reponses["budget"]["parMois"] } }), QUESTIONNAIRE.parMois, true, true)}
        </>
      )}
      {ici === "produits" && (
        <>
          {choix("produits", r.produits ? [r.produits.nombre] : [], (v) => setR({ ...r, produits: { stock: false, livraison: false, ...r.produits, nombre: v as NonNullable<Reponses["produits"]>["nombre"] } }), QUESTION.produits, false, true)}
          <fieldset>
            <legend>{QUESTIONNAIRE.aGerer}</legend>
            {gestion("stock")}
            {gestion("livraison")}
          </fieldset>
        </>
      )}

      {echec}
      <div className="questionnaire-bas">
        {rang > 0 && <button type="button" className="bouton-verre" onClick={() => aller(liste[rang - 1]!)}>{QUESTIONNAIRE.retour}</button>}
        <button type="submit" className="bouton-plein" aria-busy={enCours}>{suivante ? QUESTIONNAIRE.continuer : fin}</button>
      </div>
      {suivante && finAvant && <button type="button" className="questionnaire-fin" onClick={() => envoyer(ici, true)}>{fin}</button>}
      <button type="button" className="questionnaire-fin" onClick={() => ouvrirLibre(true)}>{QUESTIONNAIRE.libreLien}</button>
      {etat}
    </form>
  );
}
