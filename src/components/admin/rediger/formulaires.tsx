"use client";

import { Link } from "@payloadcms/ui";
import { useActionState, useEffect, useRef, useState, type FormEvent, type ReactNode } from "react";
import { CLE, COLLER, PANNES, REDIGER } from "@/content/admin/rediger";
import { CATEGORIES, JOURNAL, typo, type Categorie } from "@/content/articles";
import { TAILLES, modeleACopier, type Taille } from "@/lib/redaction/consignes";
import { ChampSecret } from "../champs-acces";
import { BoutonEnvoi } from "../clients/bouton";
import { Icone } from "../icone";
import { chercherFaits, ecrireBrouillon, effacerCle, enregistrerCle, mettreEnPage, proposerIdees, type Pret } from "./actions";

/** Le journal raconte une vraie journée : Groq l’inventerait. Il reste possible en collant un texte. */
function Rubriques({ valeur, changer }: { valeur?: Categorie; changer?: (c: Categorie) => void }) {
  return (
    <fieldset className="pleine-largeur border-0 p-0">
      <legend className="mb-2 text-lg font-semibold">{REDIGER.categorie}</legend>
      <div className="choix">
        {Object.entries(CATEGORIES).filter(([cle]) => !changer || cle !== JOURNAL).map(([cle, { nom }]) => (
          <label key={cle}>
            <input type="radio" name="categorie" value={cle} {...(changer ? { checked: valeur === cle, onChange: () => changer(cle as Categorie) } : { defaultChecked: cle === "web" })} />
            {nom}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** Le brouillon est fait : ce qu'il reste à contrôler, puis l'ouvrir. */
function Resultat({ pret, note, recommencer }: { pret: Pret; note?: string; recommencer?: ReactNode }) {
  const titre = useRef<HTMLHeadingElement>(null);
  useEffect(() => titre.current?.focus(), []);
  return (
    <section className="mt-8 grid max-w-2xl gap-5">
      <div>
        <h2 ref={titre} tabIndex={-1} className="text-2xl font-semibold outline-none">{REDIGER.fini}</h2>
        <p className="mt-2 text-xl">{pret.titre}</p>
        <p className="mt-3 text-lg text-brume">{REDIGER.relire}</p>
        {note && <p className="alerte mt-3 text-lg">{note}</p>}
      </div>
      {pret.aVerifier.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold">{REDIGER.aVerifier}</h3>
          <ul className="mt-2 list-disc pl-5">{pret.aVerifier.map((v) => <li key={v}>{v}</li>)}</ul>
        </div>
      )}
      {pret.sources.length > 0 && (
        <div>
          <h3 className="text-lg font-semibold">{REDIGER.sources}</h3>
          <ul>{pret.sources.map((s) => <li key={s.adresse}><a href={s.adresse} target="_blank" rel="noreferrer" className="lien-fort">{s.titre}</a></li>)}</ul>
        </div>
      )}
      <div className="flex flex-wrap justify-end gap-3">
        {recommencer}
        <Link href={`/admin/collections/articles/${pret.id}`} className="bouton-plein" prefetch={false}>
          <Icone nom="modifier" />
          {REDIGER.ouvrir}
        </Link>
      </div>
    </section>
  );
}

export function Ecrire() {
  const [sujet, setSujet] = useState("");
  const [question, setQuestion] = useState("");
  const [categorie, setCategorie] = useState<Categorie>("web");
  const [idees, setIdees] = useState<{ sujet: string; question: string }[]>([]);
  const [etape, setEtape] = useState<"idees" | "recherche" | "ecriture" | null>(null);
  const [erreur, setErreur] = useState("");
  const [pret, setPret] = useState<{ article: Pret; note?: string } | null>(null);

  /** Une page laissée ouverte pendant une mise en ligne, ou le réseau perdu : la saisie reste. */
  const suivre = async (travail: () => Promise<void>) => {
    setErreur("");
    try {
      await travail();
    } catch {
      setErreur(PANNES.panne);
    }
    setEtape(null);
  };

  const chercherIdees = () =>
    suivre(async () => {
      setEtape("idees");
      const reponse = await proposerIdees(categorie);
      if ("erreur" in reponse) setErreur(reponse.erreur);
      else setIdees(reponse.idees);
    });

  const envoyer = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const saisie = new FormData(e.currentTarget);
    if (sujet.trim().length < 3) return setErreur(REDIGER.sujetManquant);
    const demande = {
      sujet, question, categorie,
      avis: String(saisie.get("avis")),
      taille: saisie.get("taille") as Taille,
      liens: (String(saisie.get("liens")).match(/https:\/\/\S+/g) ?? []).slice(0, 5),
    };
    const web = saisie.get("web") === "on";
    void suivre(async () => {
      let notes = "";
      if (web || demande.liens.length) {
        setEtape("recherche");
        const faits = await chercherFaits(demande);
        if ("erreur" in faits) return setErreur(faits.erreur);
        notes = faits.notes;
      }
      setEtape("ecriture");
      const article = await ecrireBrouillon(demande, notes);
      if ("erreur" in article) return setErreur(article.erreur);
      setPret({ article, note: web && article.sources.length === 0 ? REDIGER.sansSources : undefined });
    });
  };

  if (pret)
    return <Resultat pret={pret.article} note={pret.note} recommencer={<button type="button" className="bouton-verre" onClick={() => { setPret(null); setSujet(""); setQuestion(""); }}>{REDIGER.autre}</button>} />;

  return (
    <form onSubmit={envoyer} className="formulaire-fiche" aria-busy={etape !== null}>
      <Rubriques valeur={categorie} changer={setCategorie} />
      <div className="champ pleine-largeur">
        <label htmlFor="sujet">{REDIGER.sujet}</label>
        <input id="sujet" value={sujet} onChange={(e) => setSujet(e.target.value)} placeholder={REDIGER.sujetAide} maxLength={300} autoComplete="off" />
      </div>
      <div className="pleine-largeur">
        <button type="button" className="bouton-verre bouton-court" onClick={chercherIdees} disabled={etape !== null}>
          <Icone nom="idee" />
          {etape === "idees" ? REDIGER.ideesEnCours : REDIGER.idees}
        </button>
        {idees.length > 0 && (
          <ul className="mt-3 divide-y divide-white/15">
            {idees.map((i) => (
              <li key={i.sujet}>
                <button type="button" className="min-h-12 w-full bg-transparent py-3 text-left" onClick={() => { setSujet(i.sujet); setQuestion(i.question); setIdees([]); }}>
                  <span className="block text-lg font-semibold">{typo(i.sujet)}</span>
                  <span className="block text-brume">{typo(i.question)}</span>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
      <div className="champ pleine-largeur">
        <label htmlFor="avis">{REDIGER.avis}</label>
        <textarea id="avis" name="avis" rows={4} maxLength={2000} aria-describedby="avis-aide" className="min-h-32 py-3" />
        <p id="avis-aide" className="text-brume">{REDIGER.avisAide}</p>
      </div>
      <fieldset className="pleine-largeur border-0 p-0">
        <legend className="mb-2 text-lg font-semibold">{REDIGER.taille}</legend>
        <div className="choix">
          {Object.entries(TAILLES).map(([cle, { nom }]) => (
            <label key={cle}>
              <input type="radio" name="taille" value={cle} defaultChecked={cle === "moyen"} />
              {nom}
            </label>
          ))}
        </div>
      </fieldset>
      <div className="cases pleine-largeur">
        <label>
          <input type="checkbox" name="web" defaultChecked />
          {REDIGER.web}
        </label>
      </div>
      <details className="pleine-largeur">
        <summary className="lien-fort cursor-pointer">{REDIGER.plus}</summary>
        <div className="mt-3 grid gap-5">
          <div className="champ">
            <label htmlFor="question">{REDIGER.question}</label>
            <input id="question" value={question} onChange={(e) => setQuestion(e.target.value)} maxLength={300} autoComplete="off" />
          </div>
          <div className="champ">
            <label htmlFor="liens">{REDIGER.liens}</label>
            <textarea id="liens" name="liens" rows={3} placeholder="https://…" autoCapitalize="none" className="min-h-28 py-3" />
          </div>
        </div>
      </details>
      <div className="pleine-largeur grid justify-items-end gap-3">
        <button className="bouton-plein" disabled={etape !== null}>
          <Icone nom="ia" />
          {REDIGER.ecrire}
        </button>
        <div aria-live="polite" className="w-full text-right">
          {(etape === "recherche" || etape === "ecriture") && (
            <>
              <p className="text-lg font-semibold">{REDIGER.etapes[etape]}</p>
              <p className="text-brume">{REDIGER.duree}</p>
            </>
          )}
          {erreur && <p className="alerte text-lg">{erreur}</p>}
        </div>
      </div>
    </form>
  );
}

export function Cle({ presente }: { presente: boolean }) {
  const [etat, envoyer] = useActionState(enregistrerCle, {});
  const saisie = (
    <form action={envoyer} className="grid max-w-xl gap-4">
      <p className="text-lg text-brume">{CLE.intro}</p>
      <ol className="list-decimal pl-5 text-lg">{CLE.etapes.map((e) => <li key={e} className="py-1">{e}</li>)}</ol>
      <a href={CLE.lien.href} target="_blank" rel="noreferrer" className="lien-fort">{CLE.lien.texte}</a>
      <ChampSecret libelle={CLE.champ} name="cle" autoComplete="off" placeholder="gsk_…" aide={CLE.aide} erreur={etat.erreur} />
      <BoutonEnvoi className={`justify-self-end ${presente ? "bouton-verre" : "bouton-plein"}`}>{CLE.enregistrer}</BoutonEnvoi>
    </form>
  );
  return (
    <section className="bloc" id="cle">
      <h2>{CLE.titre}</h2>
      {presente ? (
        <>
          <p className="flex items-center gap-2 text-lg"><Icone nom="valide" className="size-5 text-aube" />{CLE.presente}</p>
          <details>
            <summary className="lien-fort cursor-pointer">{CLE.remplacer}</summary>
            <div className="mt-3">{saisie}</div>
          </details>
          <form action={effacerCle}><BoutonEnvoi className="bouton-verre bouton-court"><Icone nom="supprimer" />{CLE.effacer}</BoutonEnvoi></form>
        </>
      ) : saisie}
    </section>
  );
}

export function Coller() {
  const [etat, envoyer] = useActionState(mettreEnPage, {});
  const [texte, setTexte] = useState("");
  const [copie, setCopie] = useState(false);
  if (etat.id !== undefined) return <Resultat pret={etat as Pret} recommencer={<button type="button" className="bouton-verre" onClick={() => window.location.reload()}>{REDIGER.autre}</button>} />;
  return (
    <>
      <p className="mt-6 max-w-[60ch] text-lg">{COLLER.intro}</p>
      <form action={envoyer} className="formulaire-fiche">
        <div className="champ pleine-largeur">
          <label htmlFor="texte">{COLLER.texte}</label>
          {/* Gardé si l'envoi échoue. */}
          <textarea id="texte" name="texte" rows={12} value={texte} onChange={(e) => setTexte(e.target.value)} aria-describedby="texte-aide" className="min-h-72 py-3" />
          <p id="texte-aide" className="text-brume">{COLLER.aide}</p>
        </div>
        <div className="champ pleine-largeur">
          <label htmlFor="fichier">{COLLER.fichier}</label>
          <input id="fichier" name="fichier" type="file" accept=".txt,.md,.json,text/plain,text/markdown,application/json" />
        </div>
        <Rubriques />
        <fieldset className="pleine-largeur border-0 p-0">
          <legend className="mb-2 text-lg font-semibold">{COLLER.origine}</legend>
          <div className="choix">
            {(["ecrit", "assiste"] as const).map((o) => (
              <label key={o}><input type="radio" name="origine" value={o} defaultChecked={o === "ecrit"} />{COLLER.origines[o]}</label>
            ))}
          </div>
        </fieldset>
        <div className="pleine-largeur grid justify-items-end gap-3">
          <BoutonEnvoi className="bouton-plein"><Icone nom="textes" />{COLLER.bouton}</BoutonEnvoi>
          <p aria-live="polite" className="alerte text-lg">{etat.erreur}</p>
        </div>
      </form>
      <section className="bloc">
        <p className="max-w-[60ch] text-brume">{COLLER.modeleAide}</p>
        <button type="button" className="bouton-verre bouton-court justify-self-start" onClick={() => void navigator.clipboard.writeText(modeleACopier).then(() => setCopie(true))}>
          <Icone nom={copie ? "valide" : "copier"} />
          <span aria-live="polite">{copie ? COLLER.copie : COLLER.modele}</span>
        </button>
      </section>
    </>
  );
}
