"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useTransition, type FormEvent, type ReactNode } from "react";
import { Icone, type NomIcone } from "@/components/ui/icone";
import { LienConfidentialite } from "@/components/contact/lien-confidentialite";
import { LienWhatsapp } from "@/components/contact/lien-whatsapp";
import { erreursRappel } from "@/content/contact";
import { devis, echeances, erreursDevis, iconesEcheance, iconesProjet, typesProjet } from "@/content/devis";
import { demanderDevis } from "@/lib/contact/actions";
import { ECHEANCES, TYPES_PROJET, type Echeance, type TypeProjet } from "@/lib/contact/valeurs";
import { mesurer } from "@/lib/mesure";

type Saisie = {
  typeProjet?: TypeProjet;
  besoin: string;
  echeance?: Echeance;
  nom: string;
  telephone: string;
  email: string;
};
type Erreur = keyof typeof erreursDevis;

const chargerSchema = () => import("@/lib/contact/schema");
const DERNIERE = 2;
/** L'étape où se corrige chaque champ. */
const ETAPE: Partial<Record<Erreur, number>> = { typeProjet: 0, besoin: 1, nom: 2, reponse: 2, telephone: 2, email: 2 };

const champ = "mt-2 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-xl aria-invalid:border-aube";
const choix =
  "coins-bouton flex min-h-14 cursor-pointer items-center gap-3 border border-brume/60 bg-white/5 px-4 py-3 has-checked:border-lune has-checked:bg-lune has-checked:font-semibold has-checked:text-nuit has-focus-visible:outline-2 has-focus-visible:outline-offset-4 has-focus-visible:outline-halo";

export function FormulaireDevis({ whatsapp }: { whatsapp?: string }) {
  const [etape, setEtape] = useState(0);
  const [saisie, setSaisie] = useState<Saisie>({ besoin: "", nom: "", telephone: "", email: "" });
  const [erreur, setErreur] = useState<Erreur>();
  const [envoye, setEnvoye] = useState(false);
  const [enCours, demarrer] = useTransition();
  const formulaire = useRef<HTMLFormElement>(null);
  const titre = useRef<HTMLHeadingElement>(null);
  const piege = useRef<HTMLInputElement>(null);
  const arrivee = useRef(0);
  const bouge = useRef(false);

  useEffect(() => {
    arrivee.current = performance.now();
  }, []);

  // Après un changement d'étape, la lecture reprend au titre de l'étape.
  useEffect(() => {
    if (bouge.current) titre.current?.focus();
  }, [etape, envoye]);

  // Le champ à corriger prend la main dès qu'il est affiché.
  useEffect(() => {
    if (erreur) formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true] input, input[aria-invalid=true], textarea[aria-invalid=true]")?.focus();
  }, [erreur, etape]);

  function changer(modif: Partial<Saisie>) {
    setSaisie((s) => ({ ...s, ...modif }));
    setErreur(undefined);
  }

  function aller(vers: number) {
    bouge.current = true;
    setErreur(undefined);
    setEtape(vers);
  }

  function refuser(raison: Erreur) {
    setErreur(raison);
    setEtape((e) => ETAPE[raison] ?? e);
    mesurer("contact_echec", { porte: "devis", raison });
  }

  function valider(e: FormEvent) {
    e.preventDefault();
    if (enCours) return;
    const { typeProjet } = saisie;
    if (!typeProjet) return refuser("typeProjet");
    if (etape >= 1 && !saisie.besoin.trim()) return refuser("besoin");
    if (etape < DERNIERE) {
      mesurer("devis_etape", { etape: etape + 1, type_projet: typeProjet });
      if (etape === 1) chargerSchema().catch(() => {});
      return aller(etape + 1);
    }
    const controle = { piege: piege.current?.value ?? "", duree: performance.now() - arrivee.current };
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
        {devis.etapes.map((nom, i) => (
          <span key={nom} className={`h-1 flex-1 rounded-full ${i <= etape ? "bg-aube" : "bg-white/15"}`} />
        ))}
      </div>
      <p className="mt-4 text-brume">{devis.etape(etape + 1)}</p>
      <h2 ref={titre} tabIndex={-1} id="etape" className="mt-1 text-3xl font-bold text-balance outline-none md:text-4xl">
        {devis.etapes[etape]}
      </h2>

      <div className="mt-8">
        {etape === 0 && (
          <div role="radiogroup" aria-labelledby="etape" aria-invalid={erreur === "typeProjet"} aria-describedby={erreur && "erreur"} className="grid gap-3 sm:grid-cols-2">
            {TYPES_PROJET.map((t) => (
              <label key={t} className={`${choix} text-xl`}>
                <input
                  type="radio"
                  name="typeProjet"
                  className="sr-only"
                  checked={saisie.typeProjet === t}
                  onChange={() => changer({ typeProjet: t })}
                />
                <Icone nom={iconesProjet[t]} className="size-6" />
                {typesProjet[t]}
              </label>
            ))}
          </div>
        )}

        {etape === 1 && (
          <>
            <Champ id="besoin" nom={devis.besoin} aide={devis.exemple}>
              <textarea
                id="besoin"
                rows={5}
                maxLength={2000}
                value={saisie.besoin}
                aria-invalid={erreur === "besoin"}
                aria-describedby={`besoin-aide${erreur ? " erreur" : ""}`}
                onChange={(e) => changer({ besoin: e.target.value })}
                className={`${champ} py-3`}
              />
            </Champ>
            <fieldset className="mt-8">
              <legend className="font-semibold">{devis.echeance}</legend>
              <div className="mt-2 grid gap-2 sm:grid-cols-3">
                {ECHEANCES.map((e) => (
                  <label key={e} className={choix}>
                    <input
                      type="radio"
                      name="echeance"
                      className="sr-only"
                      checked={saisie.echeance === e}
                      onChange={() => changer({ echeance: e })}
                    />
                    <Icone nom={iconesEcheance[e]} />
                    {echeances[e]}
                  </label>
                ))}
              </div>
            </fieldset>
          </>
        )}

        {etape === DERNIERE && (
          <div className="grid gap-6">
            <Champ id="nom" nom={devis.nom} icone="personne">
              <input
                id="nom"
                autoComplete="name"
                maxLength={100}
                value={saisie.nom}
                aria-invalid={erreur === "nom"}
                aria-describedby={erreur && "erreur"}
                onChange={(e) => changer({ nom: e.target.value })}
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
          <p id="erreur" className="mt-6 text-lg text-halo">
            {erreursDevis[erreur]}
          </p>
        )}
      </div>
      {/* « Continuer » sous le pouce droit. S'il manque de place, il passe dessous, toujours à droite. */}
      <div data-porte="devis" className="mt-8 flex flex-wrap items-center gap-3">
        {etape > 0 && (
          <button type="button" onClick={() => aller(etape - 1)} className="bouton-verre">
            <Icone nom="revenir" />
            {devis.precedent}
          </button>
        )}
        <button type="submit" aria-disabled={enCours} className="bouton-plein ml-auto aria-disabled:opacity-60">
          {etape < DERNIERE ? devis.suivant : enCours ? devis.envoi : devis.envoyer}
          <Icone nom={etape < DERNIERE ? "avancer" : "envoyer"} />
        </button>
      </div>
      {(erreur === "echec" || erreur === "limite") && whatsapp && (
        <div className="mt-3 grid">
          <LienWhatsapp href={whatsapp} emplacement="devis" texte={erreursRappel.secours} />
        </div>
      )}
    </form>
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
