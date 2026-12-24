"use client";

import { type SyntheticEvent, useEffect, useRef, useState } from "react";
import { reglesMotDePasse } from "@/cms/regles";
import { CONNEXION, CREATION, MESSAGES } from "@/content/admin/acces";
import { appeler } from "./appel";
import { Champ, ChampSecret, NouveauMotDePasse, erreurMotDePasse } from "./champs-acces";
import { Icone } from "./icone";

type Erreurs = Partial<Record<string, string>>;

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Le premier champ fautif prend le focus, une fois l'erreur affichée. */
function useFocusErreur(erreurs: Erreurs) {
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [erreurs]);
  return formulaire;
}

/** Vrai une fois la page prête : avant, un envoi partirait sans contrôle. */
function usePret() {
  const [pret, setPret] = useState(false);
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setPret(true), []);
  return pret;
}

const CHAMP_EMAIL = { name: "email", type: "email", inputMode: "email", autoComplete: "username", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, enterKeyHint: "next" } as const;

function Alerte({ children }: { children?: string }) {
  return (
    <p role="alert" className="alerte" hidden={!children}>
      {children}
    </p>
  );
}

export function FormulaireCreation() {
  const [nom, setNom] = useState("");
  const [email, setEmail] = useState("");
  const [secret, setSecret] = useState({ motDePasse: "", confirmation: "" });
  const [malEcrit, setMalEcrit] = useState(false);
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const pret = usePret();
  const formulaire = useFocusErreur(erreurs);

  async function envoyer(e: SyntheticEvent) {
    e.preventDefault();
    const fautes: Erreurs = {
      nom: nom.trim() ? undefined : MESSAGES.prenomVide,
      email: EMAIL.test(email.trim()) ? undefined : MESSAGES.emailFaux,
      password: erreurMotDePasse(reglesMotDePasse(secret.motDePasse, email, nom)),
      confirmation: secret.motDePasse === secret.confirmation ? undefined : MESSAGES.differents,
    };
    if (Object.values(fautes).some(Boolean)) return setErreurs(fautes);
    setEnvoi(true);
    const r = await appeler("/first-register", { nom: nom.trim(), email: email.trim(), password: secret.motDePasse });
    // Page rechargée en entier : Payload relit alors qui est connecté.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    if (r.ok) return window.location.assign("/admin/securite");
    setEnvoi(false);
    setErreurs(Object.keys(r.champs).length > 0 ? r.champs : { general: r.message });
  }

  return (
    <form ref={formulaire} method="post" noValidate onSubmit={envoyer} className="acces-panneau">
      <h1>{CREATION.titre}</h1>
      <p className="text-brume">{CREATION.intro}</p>
      <Champ libelle={CREATION.prenom} name="nom" autoComplete="given-name" autoCapitalize="words" maxLength={60} enterKeyHint="next" value={nom} onChange={(e) => setNom(e.target.value)} erreur={erreurs.nom} />
      <Champ libelle={CREATION.email} aide={CREATION.emailAide} {...CHAMP_EMAIL} value={email} onChange={(e) => setEmail(e.target.value)} onBlur={() => setMalEcrit(email !== "" && !EMAIL.test(email.trim()))} erreur={malEcrit ? MESSAGES.emailFaux : erreurs.email} />
      <NouveauMotDePasse libelle={CREATION.motDePasse} valeur={secret} changer={setSecret} email={email} nom={nom} erreurs={erreurs} />
      <Alerte>{erreurs.general}</Alerte>
      <button type="submit" className="bouton-plein" disabled={!pret || envoi}>
        {envoi ? CREATION.attente : CREATION.bouton}
      </button>
    </form>
  );
}

export function FormulaireConnexion({ suite }: { suite: string }) {
  const [email, setEmail] = useState("");
  const [motDePasse, setMotDePasse] = useState("");
  const [confiance, setConfiance] = useState(false);
  const [code, setCode] = useState("");
  const [etape, setEtape] = useState<"identifiants" | "appli" | "secours">("identifiants");
  const [erreurs, setErreurs] = useState<Erreurs>({});
  const [envoi, setEnvoi] = useState(false);
  const pret = usePret();
  const formulaire = useFocusErreur(erreurs);
  const surCode = etape !== "identifiants";

  function aller(vers: typeof etape) {
    setEtape(vers);
    setCode("");
    setErreurs({});
  }

  async function connecter(saisie?: string) {
    if (envoi) return;
    setEnvoi(true);
    const r = await appeler("/login", { email: email.trim(), password: motDePasse, code: saisie, confiance });
    if (r.ok) return window.location.assign(suite);
    setEnvoi(false);
    if (r.etape === "code") {
      if (!surCode) return aller("appli");
      setCode("");
      return setErreurs({ code: r.message });
    }
    setErreurs(surCode ? { code: r.message } : { general: r.message });
  }

  function envoyer(e: SyntheticEvent) {
    e.preventDefault();
    if (surCode) return code.trim() ? void connecter(code) : setErreurs({ code: MESSAGES.codeRequis });
    const fautes: Erreurs = { email: EMAIL.test(email.trim()) ? undefined : MESSAGES.emailFaux, password: motDePasse ? undefined : MESSAGES.motDePasseVide };
    if (Object.values(fautes).some(Boolean)) return setErreurs(fautes);
    setErreurs({});
    void connecter();
  }

  if (surCode) {
    const appli = etape === "appli";
    return (
      <form key={etape} ref={formulaire} method="post" noValidate onSubmit={envoyer} className="acces-panneau">
        <h1>{CONNEXION.codeTitre}</h1>
        <p className="text-brume">{appli ? CONNEXION.codeAide : CONNEXION.secoursAide}</p>
        {appli ? (
          <ChampCode
            autoFocus
            valeur={code}
            erreur={erreurs.code}
            changer={(v) => {
              setCode(v);
              // Le sixième chiffre envoie : rien à toucher de plus.
              if (v.length === 6) void connecter(v);
            }}
          />
        ) : (
          <Champ autoFocus libelle={CONNEXION.secours} name="secours" autoComplete="off" autoCapitalize="characters" spellCheck={false} maxLength={14} enterKeyHint="go" value={code} onChange={(e) => setCode(e.target.value)} erreur={erreurs.code} />
        )}
        <div className="acces-actions">
          <button type="button" className="bouton-verre" onClick={() => aller("identifiants")}>
            {CONNEXION.revenir}
          </button>
          <button type="submit" className="bouton-plein" disabled={envoi}>
            {envoi ? CONNEXION.attente : CONNEXION.valider}
          </button>
        </div>
        <button type="button" className="lien-fort self-start" onClick={() => aller(appli ? "secours" : "appli")}>
          {appli ? CONNEXION.versSecours : CONNEXION.versCode}
        </button>
      </form>
    );
  }

  return (
    <form key="identifiants" ref={formulaire} method="post" noValidate onSubmit={envoyer} className="acces-panneau">
      <h1>{CONNEXION.titre}</h1>
      <Champ libelle={CONNEXION.email} {...CHAMP_EMAIL} value={email} onChange={(e) => setEmail(e.target.value)} erreur={erreurs.email} />
      <ChampSecret libelle={CONNEXION.motDePasse} name="password" autoComplete="current-password" enterKeyHint="go" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} erreur={erreurs.password} />
      <label className="confiance">
        <input type="checkbox" checked={confiance} onChange={(e) => setConfiance(e.target.checked)} />
        <span>
          {CONNEXION.confiance}
          <span className="text-brume">{CONNEXION.confianceAide}</span>
        </span>
      </label>
      <Alerte>{erreurs.general}</Alerte>
      <button type="submit" className="bouton-plein" disabled={!pret || envoi}>
        <Icone nom="compte" />
        {envoi ? CONNEXION.attente : CONNEXION.bouton}
      </button>
    </form>
  );
}

export function ChampCode({ valeur, changer, erreur, libelle = CONNEXION.code, autoFocus }: {
  valeur: string;
  changer: (valeur: string) => void;
  erreur?: string;
  libelle?: string;
  autoFocus?: boolean;
}) {
  return (
    <Champ
      autoFocus={autoFocus}
      libelle={libelle}
      name="code"
      className="saisie-code"
      inputMode="numeric"
      autoComplete="one-time-code"
      placeholder="000000"
      enterKeyHint="go"
      value={valeur}
      onChange={(e) => changer(e.target.value.replace(/\D/g, "").slice(0, 6))}
      erreur={erreur}
    />
  );
}
