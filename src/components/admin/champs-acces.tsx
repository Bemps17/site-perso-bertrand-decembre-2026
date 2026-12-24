"use client";

import { type ComponentProps, useId, useState } from "react";
import { type Regles, reglesMotDePasse } from "@/cms/regles";
import { CREATION, MESSAGES, VOIR } from "@/content/admin/acces";
import { Icone } from "./icone";

type Props = { libelle: string; aide?: string; erreur?: string } & Omit<ComponentProps<"input">, "id">;

export function Champ({ libelle, aide, erreur, children, ...champ }: Props) {
  const id = useId();
  return (
    <div className="champ">
      <label htmlFor={id}>{libelle}</label>
      <div className="champ-saisie">
        <input id={id} required aria-invalid={Boolean(erreur)} aria-describedby={`${id}-aide`} {...champ} />
        {children}
      </div>
      <p id={`${id}-aide`} className={erreur ? "text-halo" : "text-brume"} role={erreur ? "alert" : undefined}>
        {erreur ?? aide}
      </p>
    </div>
  );
}

/** Un œil par champ : on vérifie ce qu'on tape sans dévoiler l'autre. */
export function ChampSecret(props: Props) {
  const [visible, setVisible] = useState(false);
  return (
    <Champ {...props} type={visible ? "text" : "password"} autoCapitalize="none" autoCorrect="off" spellCheck={false}>
      <button type="button" className="oeil" aria-label={visible ? VOIR.masquer : VOIR.afficher} onClick={() => setVisible(!visible)}>
        <Icone nom={visible ? "cacher" : "voir"} className="size-6" />
      </button>
    </Champ>
  );
}

function Regle({ remplie, children }: { remplie: boolean; children: string }) {
  return (
    <li data-remplie={remplie}>
      <Icone nom="valide" className="size-5" />
      {children}
      <span className="sr-only">{remplie ? " : oui" : " : pas encore"}</span>
    </li>
  );
}

export type Paire = { motDePasse: string; confirmation: string };

/** Dit ce qui ne va pas, ou rien. Le serveur refait le même contrôle. */
export function erreurMotDePasse(regles: Regles): string | undefined {
  return !regles.longueur ? MESSAGES.tropCourt : !regles.original ? MESSAGES.tropCourant : undefined;
}

export function NouveauMotDePasse({ libelle, valeur, changer, email, nom, erreurs }: {
  libelle: string;
  valeur: Paire;
  changer: (valeur: Paire) => void;
  email: string;
  nom?: string;
  erreurs: Partial<Record<string, string>>;
}) {
  const { motDePasse, confirmation } = valeur;
  const regles = reglesMotDePasse(motDePasse, email, nom);
  return (
    <>
      <ChampSecret
        libelle={libelle}
        name="password"
        autoComplete="new-password"
        enterKeyHint="next"
        value={motDePasse}
        onChange={(e) => changer({ motDePasse: e.target.value, confirmation })}
        erreur={erreurs.password}
      />
      <ChampSecret
        libelle={CREATION.confirmation}
        name="confirmation"
        autoComplete="new-password"
        enterKeyHint="done"
        value={confirmation}
        onChange={(e) => changer({ motDePasse, confirmation: e.target.value })}
        erreur={erreurs.confirmation}
      />
      <ul className="regles">
        <Regle remplie={regles.longueur}>{CREATION.longueur}</Regle>
        <Regle remplie={regles.longueur && regles.original}>{CREATION.original}</Regle>
        <Regle remplie={motDePasse !== "" && motDePasse === confirmation}>{CREATION.identiques}</Regle>
      </ul>
    </>
  );
}
