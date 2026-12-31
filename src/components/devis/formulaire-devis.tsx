"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/ui/icone";
import { LienConfidentialite } from "@/components/contact/lien-confidentialite";
import { LienWhatsapp } from "@/components/contact/lien-whatsapp";
import { erreursRappel } from "@/content/contact";
import { budgets, devis, echeances, erreursDevis, fonctions, iconesEcheance, iconesProjet, tailles, typesProjet } from "@/content/devis";
import { demanderDevis } from "@/lib/contact/actions";
import { BUDGETS, ECHEANCES, FONCTIONS_PAR_TYPE, TAILLES, TYPES_PROJET, type Budget, type Echeance, type Fonction, type Taille, type TypeProjet } from "@/lib/contact/valeurs";
import { reprendre } from "@/lib/generateur/ebauche";
import { mesurer } from "@/lib/mesure";

type Saisie = {
  typeProjet?: TypeProjet;
  taille?: Taille;
  fonctions: Fonction[];
  siteActuel: string;
  besoin: string;
  budget?: Budget;
  entreprise: string;
  echeance?: Echeance;
  nom: string;
  telephone: string;
  email: string;
};
type Erreur = keyof typeof erreursDevis;

const chargerSchema = () => import("@/lib/contact/schema");
const tempsDepuis = (debut: number) => performance.now() - debut;
type Etape = keyof typeof devis.etapes;
/** « Autre chose » n'a rien à cocher : l'étape des précisions est sautée. */
const etapesPour = (type?: TypeProjet): Etape[] =>
  type && FONCTIONS_PAR_TYPE[type].length === 0 ? ["projet", "besoin", "reponse"] : ["projet", "precisions", "besoin", "reponse"];
/** L'étape où se corrige chaque champ. */
const ETAPE: Partial<Record<Erreur, Etape>> = { typeProjet: "projet", besoin: "besoin", nom: "reponse", reponse: "reponse", telephone: "reponse", email: "reponse" };

const champ = "mt-2 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-xl aria-invalid:border-aube";
const choix =
  "coins-bouton flex min-h-14 cursor-pointer items-center gap-3 border border-brume/60 bg-white/5 px-4 py-3 has-checked:border-lune has-checked:bg-lune has-checked:font-semibold has-checked:text-nuit has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-halo";

type PropsChoix<T extends string> = { nom: string; valeurs: readonly T[]; textes: Record<T, string>; choisi?: T; choisir: (v: T) => void; icones?: Record<T, NomIcone>; grand?: boolean };

function Choix<T extends string>({ nom, valeurs, textes, choisi, choisir, icones, grand }: PropsChoix<T>) {
  return valeurs.map((v) => (
    <label key={v} className={`${choix} ${grand ? "text-xl" : ""}`}>
      <input type="radio" name={nom} className="sr-only" checked={choisi === v} onChange={() => choisir(v)} />
      {icones && <Icone nom={icones[v]} className={grand ? "size-6" : "size-5"} />}
      {textes[v]}
    </label>
  ));
}

export function FormulaireDevis({ whatsapp }: { whatsapp?: string }) {
  const [etape, setEtape] = useState<Etape>("projet");
  const [saisie, setSaisie] = useState<Saisie>({ fonctions: [], siteActuel: "", besoin: "", entreprise: "", nom: "", telephone: "", email: "" });
  const [erreur, setErreur] = useState<Erreur>();
  /** Compte les refus : la même erreur deux fois ramène encore au champ. */
  const [refus, setRefus] = useState(0);
  const [envoye, setEnvoye] = useState(false);
  const [enCours, demarrer] = useTransition();
  const formulaire = useRef<HTMLFormElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const piege = useRef<HTMLInputElement>(null);
  const arrivee = useRef(0);
  const bouge = useRef(false);

  useEffect(() => {
    arrivee.current = performance.now();
    // Venu de l'essai de site : ses réponses sont déjà écrites, il les relit et complète.
    const ebauche = reprendre();
    if (!ebauche) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- le stockage du navigateur n'existe pas sur le serveur
    setSaisie((s) => ({ ...s, ...ebauche, typeProjet: "site" }));
    setEtape("precisions");
  }, []);

  // Après un changement d'étape, la lecture reprend au titre de l'étape.
  useEffect(() => {
    if (bouge.current) titre.current?.focus();
  }, [etape, envoye]);

  // Le champ à corriger prend la main dès qu'il est affiché.
  useEffect(() => {
    if (erreur) formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true] input, input[aria-invalid=true], textarea[aria-invalid=true]")?.focus();
  }, [erreur, etape, refus]);

  function changer(modif: Partial<Saisie>) {
    setSaisie((s) => ({ ...s, ...modif }));
    setErreur(undefined);
  }

  const etapes = etapesPour(saisie.typeProjet);
  const rang = etapes.indexOf(etape);

  function aller(vers: Etape) {
    bouge.current = true;
    setErreur(undefined);
    setEtape(vers);
  }

  function refuser(raison: Erreur) {
    setErreur(raison);
    setRefus((n) => n + 1);
    setEtape((e) => ETAPE[raison] ?? e);
    mesurer("contact_echec", { porte: "devis", raison });
  }

  function valider(e: FormEvent) {
    e.preventDefault();
    if (enCours) return;
    const { typeProjet } = saisie;
    if (!typeProjet) return refuser("typeProjet");
    if (rang >= etapes.indexOf("besoin") && !saisie.besoin.trim()) return refuser("besoin");
    const suivante = etapes[rang + 1];
    if (suivante) {
      mesurer("devis_etape", { etape, type_projet: typeProjet });
      if (suivante === "reponse") chargerSchema().catch(() => {});
      return aller(suivante);
    }
    const controle = { piege: piege.current?.value ?? "", duree: tempsDepuis(arrivee.current) };
    demarrer(async () => {
      // Si le module ne se charge pas, le serveur vérifie avec le même schéma.
      const schema = await chargerSchema().catch(() => undefined);
      const invalide = schema?.schemaDevis.safeParse(saisie).error?.issues[0]?.path[0];
      if (invalide) return refuser(invalide as Erreur);
      setErreur(undefined);
      const resultat = await demanderDevis(saisie, controle).catch(() => ({ ok: false, raison: "echec" }) as const);
      if (!resultat.ok) return refuser(resultat.raison === "saisie" ? "echec" : resultat.raison);
      mesurer("devis_envoye", { type_projet: typeProjet });
      bouge.current = true;
      setEnvoye(true);
    });
  }

  if (envoye)
    return (
      <div className="mt-12">
        <h2 ref={titre} tabIndex={-1} className="text-3xl font-bold outline-none md:text-4xl">
          {devis.confirmation}
        </h2>
        <p className="mt-4 text-xl text-pretty">{devis.confirmationTexte}</p>
        <Link href="/realisations" className="bouton-verre mt-8">
          {devis.retour}
        </Link>
      </div>
    );

  return (
    <form ref={formulaire} onSubmit={valider} noValidate className="mt-12">
      <div className="flex gap-2" aria-hidden="true">
        {etapes.map((nom, i) => (
          <span key={nom} className={`h-1 flex-1 rounded-full ${i <= rang ? "bg-aube" : "bg-white/15"}`} />
        ))}
      </div>
      <p id="rang" className="mt-4 text-brume">{devis.etape(rang + 1, etapes.length)}</p>
      <h2 ref={titre} tabIndex={-1} id="etape" aria-describedby="rang" className="mt-1 text-3xl font-bold text-balance outline-none md:text-4xl">
        {devis.etapes[etape]}
      </h2>

      <div className="mt-8">
        {etape === "projet" && (
          <div role="radiogroup" aria-labelledby="etape" aria-required="true" aria-invalid={erreur === "typeProjet"} aria-describedby={erreur && "erreur"} className="grid gap-3 sm:grid-cols-2">
            <Choix nom="typeProjet" valeurs={TYPES_PROJET} textes={typesProjet} choisi={saisie.typeProjet} choisir={(typeProjet) => changer({ typeProjet })} icones={iconesProjet} grand />
          </div>
        )}

        {etape === "precisions" && saisie.typeProjet && (
          <div className="grid gap-8">
            <p className="-mt-4 text-lg text-brume">{devis.facultatif}</p>
            {saisie.typeProjet === "refonte" && (
              <Champ id="siteActuel" nom={devis.siteActuel} icone="site">
                <input
                  id="siteActuel"
                  inputMode="url"
                  autoComplete="url"
                  autoCapitalize="none"
                  spellCheck={false}
                  maxLength={200}
                  placeholder={devis.siteActuelExemple}
                  value={saisie.siteActuel}
                  onChange={(e) => changer({ siteActuel: e.target.value })}
                  className={`${champ} h-14 placeholder:text-brume`}
                />
              </Champ>
            )}
            {saisie.typeProjet === "site" && (
              <Groupe nom={devis.taille} colonnes="sm:grid-cols-3">
                <Choix nom="taille" valeurs={TAILLES} textes={tailles} choisi={saisie.taille} choisir={(taille) => changer({ taille })} />
              </Groupe>
            )}
            <Groupe nom={devis.fonctions} colonnes="sm:grid-cols-2">
              {FONCTIONS_PAR_TYPE[saisie.typeProjet].map((f) => (
                <label key={f} className={`group ${choix}`}>
                  <input
                    type="checkbox"
                    className="sr-only"
                    checked={saisie.fonctions.includes(f)}
                    onChange={(e) => changer({ fonctions: e.target.checked ? [...saisie.fonctions, f] : saisie.fonctions.filter((x) => x !== f) })}
                  />
                  <span aria-hidden="true" className="grid size-5 shrink-0 place-items-center rounded-[5px] border-2 border-current">
                    <Icone nom="valide" className="size-4 opacity-0 group-has-checked:opacity-100" />
                  </span>
                  {fonctions[f]}
                </label>
              ))}
            </Groupe>
          </div>
        )}

        {etape === "besoin" && (
          <>
            <Champ id="besoin" nom={devis.besoin} aide={devis.exemple}>
              <textarea
                id="besoin"
                required
                rows={5}
                maxLength={2000}
                value={saisie.besoin}
                aria-invalid={erreur === "besoin"}
                aria-describedby={`besoin-aide${erreur ? " erreur" : ""}`}
                onChange={(e) => changer({ besoin: e.target.value })}
                className={`${champ} py-3`}
              />
            </Champ>
            <div className="mt-8 grid gap-8">
              <Groupe nom={devis.echeance} colonnes="sm:grid-cols-3">
                <Choix nom="echeance" valeurs={ECHEANCES} textes={echeances} choisi={saisie.echeance} choisir={(echeance) => changer({ echeance })} icones={iconesEcheance} />
              </Groupe>
              <Groupe nom={devis.budget} colonnes="grid-cols-2">
                <Choix nom="budget" valeurs={BUDGETS} textes={budgets} choisi={saisie.budget} choisir={(budget) => changer({ budget })} />
              </Groupe>
            </div>
          </>
        )}

        {etape === "reponse" && (
          <div className="grid gap-6">
            <Champ id="nom" nom={devis.nom} icone="personne">
              <input
                id="nom"
                required
                autoComplete="name"
                maxLength={100}
                value={saisie.nom}
                aria-invalid={erreur === "nom"}
                aria-describedby={erreur && "erreur"}
                onChange={(e) => changer({ nom: e.target.value })}
                className={`${champ} h-14`}
              />
            </Champ>
            <Champ id="entreprise" nom={devis.entreprise} icone="entreprise">
              <input
                id="entreprise"
                autoComplete="organization"
                maxLength={160}
                value={saisie.entreprise}
                onChange={(e) => changer({ entreprise: e.target.value })}
                className={`${champ} h-14`}
              />
            </Champ>
            <Champ id="telephone" nom={devis.telephone} icone="rappel">
              <input
                id="telephone"
                type="tel"
                autoComplete="tel"
                maxLength={40}
                value={saisie.telephone}
                aria-invalid={erreur === "telephone" || erreur === "reponse"}
                aria-describedby={`reponse-aide${erreur ? " erreur" : ""}`}
                onChange={(e) => changer({ telephone: e.target.value })}
                className={`${champ} h-14 tabular-nums`}
              />
            </Champ>
            <Champ id="email" nom={devis.email} icone="email">
              <input
                id="email"
                type="email"
                autoComplete="email"
                spellCheck={false}
                maxLength={200}
                value={saisie.email}
                aria-invalid={erreur === "email"}
                aria-describedby={`reponse-aide${erreur ? " erreur" : ""}`}
                onChange={(e) => changer({ email: e.target.value })}
                className={`${champ} h-14`}
              />
            </Champ>
            <p id="reponse-aide" className="-mt-2 text-brume">
              {devis.unSeul}
            </p>
            <div className="-mt-5">
              <LienConfidentialite />
            </div>
          </div>
        )}
      </div>

      {/* Champ piège : invisible, seuls les robots le remplissent. */}
      <input ref={piege} name="suite" tabIndex={-1} autoComplete="off" aria-hidden="true" className="hidden" />
      <div role="alert">
        {erreur && (
          <p key={refus} id="erreur" className="mt-6 text-lg text-halo">
            {erreursDevis[erreur]}
          </p>
        )}
      </div>
      {/* « Continuer » sous le pouce droit. S'il manque de place, il passe dessous, toujours à droite. */}
      <div data-porte="devis" className="mt-8 flex flex-wrap items-center gap-3">
        {rang > 0 && (
          <button type="button" onClick={() => aller(etapes[rang - 1]!)} className="bouton-verre">
            <Icone nom="revenir" />
            {devis.precedent}
          </button>
        )}
        <button type="submit" aria-disabled={enCours} className="bouton-plein ml-auto aria-disabled:opacity-60">
          {etape !== "reponse" ? devis.suivant : enCours ? devis.envoi : devis.envoyer}
          <Icone nom={etape !== "reponse" ? "avancer" : "envoyer"} />
        </button>
      </div>
      <p role="status" className="sr-only">
        {enCours && etape === "reponse" && devis.envoi}
      </p>
      {(erreur === "echec" || erreur === "limite") && whatsapp && (
        <div className="mt-3 grid">
          <LienWhatsapp href={whatsapp} emplacement="devis" texte={erreursRappel.secours} />
        </div>
      )}
    </form>
  );
}

function Groupe({ nom, colonnes, children }: { nom: string; colonnes: string; children: ReactNode }) {
  return (
    <fieldset className="min-w-0">
      <legend className="font-semibold">{nom}</legend>
      <div className={`mt-2 grid gap-2 ${colonnes}`}>{children}</div>
    </fieldset>
  );
}

type PropsChamp = { id: string; nom: string; icone?: NomIcone; aide?: string; children: ReactNode };

function Champ({ id, nom, icone, aide, children }: PropsChamp) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 font-semibold">
        {icone && <Icone nom={icone} className="size-4.5 text-aube" />}
        {nom}
      </label>
      {children}
      {aide && (
        <p id={`${id}-aide`} className="mt-2 text-brume">
          {aide}
        </p>
      )}
    </div>
  );
}
