"use client";

import { useActionState, useEffect, useRef, useState, type ComponentProps, type ReactNode } from "react";
import { reglesMotDePasse } from "@/cms/regles";
import { Icone, type NomIcone } from "@/components/ui/icone";
import { CONNEXION, INVITATION } from "@/content/espace";
import { occuper } from "./occuper";
import { entrer, ouvrirEspace, type EtatAcces } from "@/lib/espace/actions";

const champ = "mt-2 h-14 w-full coins-bouton border border-brume/60 bg-black/50 px-4 text-xl aria-invalid:border-aube";

function Champ({ id, nom, icone, aide, children, ...plus }: { id: string; nom: string; icone: NomIcone; /** Id du texte qui explique le champ. */ aide?: string; children?: ReactNode } & Omit<ComponentProps<"input">, "id">) {
  return (
    <div>
      <label htmlFor={id} className="flex items-center gap-2 text-xl font-semibold">
        <Icone nom={icone} />
        {nom}
      </label>
      <div className="relative">
        <input id={id} name={id} required aria-describedby={[plus["aria-invalid"] && "erreur", aide].filter(Boolean).join(" ") || undefined} autoCapitalize="none" autoCorrect="off" spellCheck={false} {...plus} className={`${champ} ${children ? "pr-16" : ""}`} />
        {children}
      </div>
    </div>
  );
}

function ChampSecret(props: ComponentProps<typeof Champ>) {
  const [visible, setVisible] = useState(false);
  return (
    <Champ {...props} type={visible ? "text" : "password"}>
      <button type="button" aria-label={visible ? CONNEXION.masquer : CONNEXION.afficher} onClick={() => setVisible(!visible)} className="absolute right-0 bottom-0 grid size-14 place-items-center text-brume">
        <Icone nom={visible ? "cacher" : "voir"} className="size-6" />
      </button>
    </Champ>
  );
}

function Regle({ remplie, children }: { remplie: boolean; children: string }) {
  return (
    <li className={`flex items-center gap-2 ${remplie ? "text-lune" : "text-brume"}`}>
      <Icone nom="valide" className={`size-5 ${remplie ? "text-aube" : "opacity-30"}`} />
      {children}
      <span className="sr-only">{remplie ? " : oui" : " : pas encore"}</span>
    </li>
  );
}

function Pied({ erreur, enCours, bouton, attente }: { erreur?: string; enCours: boolean; bouton: string; attente: string }) {
  return (
    <>
      {erreur && <p id="erreur" role="alert" className="text-lg font-semibold text-halo">{erreur}</p>}
      <button className="bouton-plein w-full sm:ml-auto sm:w-auto" {...occuper(enCours)}>
        {enCours ? attente : bouton}
        <Icone nom="avancer" />
      </button>
    </>
  );
}

/** Après un refus, le champ à corriger reprend la main. */
function useCorriger(etat: EtatAcces) {
  const formulaire = useRef<HTMLFormElement>(null);
  useEffect(() => {
    if (etat.erreur) formulaire.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [etat]);
  return formulaire;
}

export function FormulaireConnexion() {
  const [etat, envoyer, enCours] = useActionState(entrer, {});
  const formulaire = useCorriger(etat);
  return (
    <form ref={formulaire} action={envoyer} className="grid gap-6">
      <Champ key={etat.email} id="email" nom={CONNEXION.email} icone="email" type="email" inputMode="email" autoComplete="username" defaultValue={etat.email} />
      <ChampSecret id="motDePasse" nom={CONNEXION.motDePasse} icone="cadenas" autoComplete="current-password" aria-invalid={Boolean(etat.erreur)} />
      <Pied erreur={etat.erreur} enCours={enCours} bouton={CONNEXION.bouton} attente={CONNEXION.attente} />
    </form>
  );
}

export function FormulaireInvitation({ jeton, nom, email: connu }: { jeton: string; nom: string; email: string }) {
  const [etat, envoyer, enCours] = useActionState(ouvrirEspace.bind(null, jeton), {});
  const [email, setEmail] = useState(connu);
  const [motDePasse, setMotDePasse] = useState("");
  const formulaire = useCorriger(etat);
  const regles = reglesMotDePasse(motDePasse, email, nom);
  return (
    <form ref={formulaire} action={envoyer} className="grid gap-6">
      <Champ id="email" nom={CONNEXION.email} icone="email" type="email" inputMode="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={etat.champ === "email"} />
      <ChampSecret id="motDePasse" nom={CONNEXION.motDePasse} icone="cadenas" autoComplete="new-password" aide="regles" value={motDePasse} onChange={(e) => setMotDePasse(e.target.value)} aria-invalid={etat.champ === "motDePasse"} />
      <ul id="regles" className="grid gap-1.5 text-lg">
        <Regle remplie={regles.longueur}>{INVITATION.longueur}</Regle>
        <Regle remplie={regles.longueur && regles.original}>{INVITATION.original}</Regle>
      </ul>
      <Pied erreur={etat.erreur} enCours={enCours} bouton={INVITATION.bouton} attente={INVITATION.attente} />
    </form>
  );
}
