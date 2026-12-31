"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type FormEvent } from "react";
import { flushSync } from "react-dom";
import { Icone } from "@/components/ui/icone";
import { BESOINS, COULEURS, STYLES, besoins, couleurs, generateur as t, styles, type Besoin, type Couleur } from "@/content/generateur";
import { garder } from "@/lib/generateur/ebauche";
import { integrerPhotos } from "@/lib/generateur/photos";
import { fabriquer, trouverFamille, type Demande } from "@/lib/generateur/fabriquer";
import { mesurer } from "@/lib/mesure";

const champ = "mt-2 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-xl aria-invalid:border-aube placeholder:text-brume";
const choix =
  "coins-bouton flex min-h-13 cursor-pointer items-center gap-3 border border-brume/60 bg-white/5 px-4 py-3 has-checked:border-lune has-checked:bg-lune has-checked:font-semibold has-checked:text-nuit has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-halo";

const VIDE: Demande = { activite: "", nom: "", ville: "", besoins: [], style: "clair", services: "" };
const servicesDe = (activite: string) => trouverFamille(activite).services.map(([n]) => n).join("\n");

/** Le site fabriqué vit dans un cadre isolé : ses scripts ne voient ni la page, ni ses données. */
function Cadre({ html, className = "" }: { html: string; className?: string }) {
  return <iframe title={t.apercu} srcDoc={html} sandbox="allow-scripts allow-forms" className={`block border-0 bg-white ${className}`} />;
}

export function Generateur() {
  const [demande, setDemande] = useState<Demande>(VIDE);
  const [libre, setLibre] = useState(false);
  /** L'activité dont viennent les services affichés : les revoir ne les efface pas. */
  const [servicesPour, setServicesPour] = useState("");
  const [erreur, setErreur] = useState(false);
  const [montre, setMontre] = useState<Demande>();
  const [telephone, setTelephone] = useState(false);
  const [grand, setGrand] = useState(false);
  const activite = useRef<HTMLInputElement>(null);
  const resultat = useRef<HTMLHeadingElement>(null);
  const debut = useRef<HTMLHeadingElement>(null);
  const fenetre = useRef<HTMLDialogElement>(null);
  const present = Boolean(montre);
  const [html, setHtml] = useState("");

  useEffect(() => {
    if (!montre) return;
    let perime = false;
    integrerPhotos(fabriquer(montre)).then((page) => !perime && setHtml(page));
    return () => {
      perime = true;
    };
  }, [montre]);

  useEffect(() => {
    if (!present) return;
    resultat.current?.focus({ preventScroll: true });
    resultat.current?.scrollIntoView();
  }, [present]);

  // Le site se refait quand on a fini d'écrire, pas à chaque lettre.
  useEffect(() => {
    if (!present) return;
    const attente = setTimeout(() => setMontre(demande), 350);
    return () => clearTimeout(attente);
  }, [demande, present]);

  const changer = (modif: Partial<Demande>) => setDemande((d) => ({ ...d, ...modif }));

  /** Les cases du métier se cochent seules, jusqu'à ce que le visiteur choisisse lui-même. */
  function ecrireActivite(texte: string) {
    setErreur(false);
    changer({ activite: texte, ...(libre ? {} : { besoins: texte.trim() ? trouverFamille(texte).besoins : [] }) });
  }

  function cocher(b: Besoin, oui: boolean) {
    setLibre(true);
    changer({ besoins: BESOINS.filter((x) => (x === b ? oui : demande.besoins.includes(x))) });
  }

  function valider(e: FormEvent) {
    e.preventDefault();
    if (!demande.activite.trim()) {
      setErreur(true);
      activite.current?.focus();
      return;
    }
    const complete = demande.activite === servicesPour ? demande : { ...demande, services: servicesDe(demande.activite) };
    setServicesPour(demande.activite);
    setDemande(complete);
    setMontre(complete);
    mesurer("ebauche_creee", { famille: trouverFamille(demande.activite).cle });
  }

  if (!montre)
    return (
      <div className="mx-auto max-w-2xl pb-28">
        <h1 ref={debut} tabIndex={-1} className="titre-section scroll-mt-28 outline-none">
          {t.titre}
        </h1>
        <p className="mt-5 text-xl text-pretty">{t.texte}</p>
        <form onSubmit={valider} noValidate className="plaque mt-10 grid gap-8 px-5 py-6 md:px-8 md:py-8">
          <div>
            <label htmlFor="activite" className="text-xl font-semibold">
              {t.activite}
            </label>
            <input
              ref={activite}
              id="activite"
              required
              maxLength={60}
              autoComplete="organization-title"
              placeholder={t.activiteExemple}
              value={demande.activite}
              aria-invalid={erreur}
              aria-describedby={erreur ? "erreur" : undefined}
              onChange={(e) => ecrireActivite(e.target.value)}
              className={`${champ} h-14`}
            />
            <div role="alert">
              {erreur && (
                <p id="erreur" className="mt-2 text-lg text-halo">
                  {t.erreur}
                </p>
              )}
            </div>
            <div role="group" aria-label={t.essaisNom} className="mt-3 flex flex-wrap gap-2">
              {t.essais.map((e) => (
                <button key={e} type="button" onClick={() => ecrireActivite(e)} className="coins-bouton min-h-11 border border-brume/40 px-3 text-brume hover:text-lune">
                  {e}
                </button>
              ))}
            </div>
          </div>
          <div className="grid gap-6 sm:grid-cols-2">
            <Texte id="nom" nom={t.nom} auto="organization" valeur={demande.nom} changer={(nom) => changer({ nom })} />
            <Texte id="ville" nom={t.ville} auto="address-level2" valeur={demande.ville} changer={(ville) => changer({ ville })} />
          </div>
          <fieldset className="min-w-0">
            <legend className="font-semibold">{t.besoins}</legend>
            <div className="mt-2 grid gap-2 sm:grid-cols-2">
              {BESOINS.map((b) => (
                <label key={b} className={choix}>
                  <input type="checkbox" className="sr-only" checked={demande.besoins.includes(b)} onChange={(e) => cocher(b, e.target.checked)} />
                  <Icone nom={besoins[b].icone} />
                  {besoins[b].nom}
                </label>
              ))}
            </div>
          </fieldset>
          <div className="flex flex-wrap items-center gap-x-6 gap-y-4">
            <p className="flex-1 basis-56 text-brume">{t.prive}</p>
            <button type="submit" data-porte="devis" className="bouton-plein ml-auto">
              {t.fabriquer}
              <Icone nom="avancer" />
            </button>
          </div>
        </form>
      </div>
    );

  return (
    <div className="mx-auto max-w-6xl pb-28">
      <h1 ref={resultat} tabIndex={-1} className="titre-section scroll-mt-28 outline-none">
        {t.resultat}
      </h1>
      <p className="mt-4 text-xl text-pretty">{t.resultatTexte}</p>

      <div className="mt-8 grid gap-8">
        <div className="min-w-0">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
            <div role="group" aria-label={t.largeur} className="hidden gap-2 lg:flex">
              {[false, true].map((mobile) => (
                <button
                  key={String(mobile)}
                  type="button"
                  aria-pressed={telephone === mobile}
                  onClick={() => setTelephone(mobile)}
                  className="coins-bouton flex min-h-11 items-center gap-2 border border-brume/60 px-4 aria-pressed:border-lune aria-pressed:bg-lune aria-pressed:font-semibold aria-pressed:text-nuit"
                >
                  <Icone nom={mobile ? "appli" : "site"} className="size-4.5" />
                  {mobile ? t.telephone : t.ordinateur}
                </button>
              ))}
            </div>
            <button
              type="button"
              className="bouton-verre ml-auto"
              onClick={() => {
                setGrand(true);
                fenetre.current?.showModal();
              }}
            >
              <Icone nom="agrandir" />
              {t.agrandir}
            </button>
          </div>
          <Cadre html={html} className={`mx-auto h-[70svh] max-w-full coins-bouton lg:h-[44rem] ${telephone ? "w-[24.375rem]" : "w-full"}`} />
        </div>

        <div className="grid content-start gap-x-12 gap-y-7 lg:order-first lg:grid-cols-[auto_auto_1fr]">
          <fieldset className="min-w-0">
            <legend className="font-semibold">{t.style}</legend>
            <div className="mt-2 flex flex-wrap gap-2">
              {STYLES.map((s) => (
                <label key={s} className={choix}>
                  <input type="radio" name="style" className="sr-only" checked={demande.style === s} onChange={() => changer({ style: s })} />
                  {styles[s]}
                </label>
              ))}
            </div>
          </fieldset>
          <fieldset className="min-w-0">
            <legend className="font-semibold">
              {t.couleur} : {demande.couleur ? couleurs[demande.couleur].toLowerCase() : t.couleurMetier.toLowerCase()}
            </legend>
            <div className="mt-3 flex flex-wrap gap-2">
              {[undefined, ...(Object.keys(COULEURS) as Couleur[])].map((c) => (
                <label key={c ?? "metier"} className="coins-bouton grid size-12 cursor-pointer place-items-center border-2 border-transparent has-checked:border-lune has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-halo">
                  <input type="radio" name="couleur" className="sr-only" aria-label={c ? couleurs[c] : t.couleurMetier} checked={demande.couleur === c} onChange={() => changer({ couleur: c })} />
                  <span className="size-9 rounded-lg" style={{ background: c ? COULEURS[c] : trouverFamille(demande.activite).couleur }} />
                </label>
              ))}
            </div>
          </fieldset>
          <div>
            <label htmlFor="services" className="font-semibold">
              {t.services}
            </label>
            <textarea id="services" rows={4} maxLength={600} value={demande.services} onChange={(e) => changer({ services: e.target.value })} className={`${champ} py-3 text-lg`} />
          </div>
        </div>
      </div>

      <p className="mt-10 max-w-[52ch] text-xl text-pretty">{t.suite}</p>
      <div data-porte="devis" className="mt-6 flex flex-wrap items-center gap-3">
        <button type="button" onClick={() => {
            flushSync(() => setMontre(undefined));
            debut.current?.focus();
          }} className="bouton-verre">
          <Icone nom="revenir" />
          {t.modifier}
        </button>
        <Link
          href="/devis"
          className="bouton-plein ml-auto"
          onClick={() => {
            garder(demande);
            mesurer("ebauche_voulue", { famille: trouverFamille(demande.activite).cle });
          }}
        >
          {t.vouloir}
          <Icone nom="avancer" />
        </Link>
      </div>

      <dialog ref={fenetre} aria-label={t.apercu} onClose={() => setGrand(false)} className="zone-nuit m-0 h-dvh max-h-none w-screen max-w-none bg-nuit p-0">
        {grand && (
          <div className="flex h-full flex-col">
            <div className="flex justify-end p-2">
              <button type="button" onClick={() => fenetre.current?.close()} className="flex min-h-12 items-center gap-2 px-4 font-semibold">
                {t.fermer}
                <Icone nom="fermer" />
              </button>
            </div>
            <Cadre html={html} className="w-full flex-1" />
          </div>
        )}
      </dialog>
    </div>
  );
}

function Texte({ id, nom, auto, valeur, changer }: { id: string; nom: string; auto: string; valeur: string; changer: (v: string) => void }) {
  return (
    <div>
      <label htmlFor={id} className="font-semibold">
        {nom}
      </label>
      <input id={id} maxLength={60} autoComplete={auto} value={valeur} onChange={(e) => changer(e.target.value)} className={`${champ} h-14`} />
    </div>
  );
}
