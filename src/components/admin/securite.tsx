"use client";

import { type SyntheticEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { reglesMotDePasse } from "@/cms/regles";
import { MESSAGES, SECURITE } from "@/content/admin/acces";
import { ChampCode } from "./acces-formulaires";
import { appeler } from "./appel";
import { Champ, NouveauMotDePasse, erreurMotDePasse } from "./champs-acces";
import { Icone } from "./icone";

type Preparation = { cle: string; adresse: string; qr: string };

export function Copier({ texte, libelle, className }: { texte: string; libelle: string; className: string }) {
  const [copie, setCopie] = useState(false);
  return (
    <button type="button" className={className} onClick={() => navigator.clipboard.writeText(texte).then(() => setCopie(true), () => undefined)}>
      <Icone nom={copie ? "valide" : "copier"} />
      <span aria-live="polite">{copie ? SECURITE.copie : libelle}</span>
    </button>
  );
}

export function DoubleAuthentification({ active, codesRestants }: { active: boolean; codesRestants: number }) {
  const router = useRouter();
  const [preparation, setPreparation] = useState<Preparation>();
  const [codes, setCodes] = useState<string[]>();
  const [code, setCode] = useState("");
  const [erreur, setErreur] = useState<string>();
  const [envoi, setEnvoi] = useState(false);

  async function faire<T>(chemin: string, corps: object, ensuite: (corps: T) => void) {
    setEnvoi(true);
    setErreur(undefined);
    const r = await appeler<T>(chemin, corps);
    setEnvoi(false);
    setCode("");
    if (r.ok) ensuite(r.corps);
    else setErreur(r.message);
  }

  const activer = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!code) return setErreur(MESSAGES.codeRequis);
    void faire<{ codes: string[] }>("/double/activer", { code }, (r) => {
      setPreparation(undefined);
      setCodes(r.codes);
      router.refresh();
    });
  };
  const arreter = (e: SyntheticEvent) => {
    e.preventDefault();
    if (!code.trim()) return setErreur(MESSAGES.codeRequis);
    void faire("/double/arreter", { code }, () => router.refresh());
  };

  return (
    <section aria-labelledby="double">
      <h2 id="double">
        <Icone nom="securite" className="size-6 text-aube" />
        {codes ? SECURITE.secoursTitre : SECURITE.doubleTitre}
        {active && !codes && <span className="etat-actif">{SECURITE.active}</span>}
      </h2>

      {codes ? (
        <>
          <p className="text-brume">{SECURITE.secoursTexte}</p>
          <ul className="codes-secours">
            {codes.map((c) => (
              <li key={c}>{c}</li>
            ))}
          </ul>
          <div className="acces-actions">
            <Copier texte={codes.join("\n")} libelle={SECURITE.copierTout} className="bouton-verre" />
            <button type="button" className="bouton-plein" onClick={() => router.push("/admin")}>
              {SECURITE.termine}
            </button>
          </div>
        </>
      ) : active ? (
        <>
          <p>{SECURITE.restants(codesRestants)}</p>
          <p className="text-brume">{SECURITE.renouveler}</p>
          <details className="confirmer">
            <summary className="bouton-verre">{SECURITE.arreter}</summary>
            <form method="post" noValidate onSubmit={arreter}>
              <Champ libelle={SECURITE.arreterCode} name="code" autoComplete="one-time-code" maxLength={14} value={code} onChange={(e) => setCode(e.target.value)} erreur={erreur} />
              <button type="submit" className="bouton-plein" disabled={envoi}>
                {SECURITE.arreter}
              </button>
            </form>
          </details>
        </>
      ) : preparation ? (
        <ol className="etapes">
          <li>
            <h3>{SECURITE.etapeAppli}</h3>
            <p className="text-brume">{SECURITE.etapeAppliTexte}</p>
            <p className="flex gap-6">
              {[SECURITE.appliAndroid, SECURITE.appliIphone].map((a) => (
                <a key={a.href} href={a.href} target="_blank" rel="noreferrer" className="lien-fort">
                  {a.texte}
                </a>
              ))}
            </p>
          </li>
          <li>
            <h3>{SECURITE.etapeAjout}</h3>
            <a href={preparation.adresse} className="bouton-verre sur-telephone">
              {SECURITE.ajouter}
            </a>
            <div className="sur-ordinateur">
              <p className="text-brume">{SECURITE.scanner}</p>
              {/* eslint-disable-next-line @next/next/no-img-element -- image fabriquée à la volée, à ne pas mettre en cache */}
              <img src={preparation.qr} alt={SECURITE.scanner} width={200} height={200} />
            </div>
            <p className="text-brume">{SECURITE.cle}</p>
            <div className="cle">
              <code>{preparation.cle.match(/.{1,4}/g)?.join(" ")}</code>
              <Copier texte={preparation.cle} libelle={SECURITE.copier} className="lien-fort gap-2" />
            </div>
          </li>
          <li>
            <h3>{SECURITE.etapeCode}</h3>
            <form method="post" noValidate onSubmit={activer}>
              <ChampCode valeur={code} changer={setCode} erreur={erreur} />
              <button type="submit" className="bouton-plein" disabled={envoi}>
                {SECURITE.valider}
              </button>
            </form>
          </li>
        </ol>
      ) : (
        <>
          <p className="text-brume">{SECURITE.doubleIntro}</p>
          {erreur && <p role="alert" className="alerte">{erreur}</p>}
          <div className="acces-actions">
            <button type="button" className="bouton-verre" onClick={() => router.push("/admin")}>
              {SECURITE.plusTard}
            </button>
            <button type="button" className="bouton-plein" disabled={envoi} onClick={() => faire<Preparation>("/double/preparer", {}, setPreparation)}>
              {SECURITE.commencer}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

export function MotDePasse({ compte, email }: { compte: number | string; email: string }) {
  const [secret, setSecret] = useState({ motDePasse: "", confirmation: "" });
  const [erreurs, setErreurs] = useState<Partial<Record<string, string>>>({});
  const [fait, setFait] = useState(false);
  const [envoi, setEnvoi] = useState(false);

  async function envoyer(e: SyntheticEvent) {
    e.preventDefault();
    const fautes = {
      password: erreurMotDePasse(reglesMotDePasse(secret.motDePasse, email)),
      confirmation: secret.motDePasse === secret.confirmation ? undefined : MESSAGES.differents,
    };
    setErreurs(fautes);
    setFait(false);
    if (fautes.password || fautes.confirmation) return;
    setEnvoi(true);
    const r = await appeler(`/${compte}`, { password: secret.motDePasse }, "PATCH");
    setEnvoi(false);
    if (!r.ok) return setErreurs({ password: r.champs.password ?? r.message });
    setSecret({ motDePasse: "", confirmation: "" });
    setFait(true);
  }

  return (
    <section aria-labelledby="mot-de-passe">
      <details className="confirmer">
        <summary className="lien-fort" id="mot-de-passe">{SECURITE.changer}</summary>
        <form method="post" noValidate onSubmit={envoyer}>
          {/* Dit au gestionnaire de mots de passe quel compte mettre à jour. */}
          <input type="email" name="email" autoComplete="username" value={email} readOnly hidden />
          <NouveauMotDePasse libelle={SECURITE.nouveau} valeur={secret} changer={setSecret} email={email} erreurs={erreurs} />
          <button type="submit" className="bouton-plein" disabled={envoi}>
            {SECURITE.changer}
          </button>
        </form>
      </details>
      <p role="status">{fait && SECURITE.change}</p>
    </section>
  );
}
