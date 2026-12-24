"use client";

import Link from "next/link";
import { useEffect, useRef, useState, type CSSProperties, type RefObject } from "react";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { Icone } from "@/components/ui/icone";
import { navigation } from "@/content/site";

export const OUVERTURES = [
  { cle: "papyrus", nom: "Papyrus" },
  { cle: "escalier", nom: "Escalier" },
  { cle: "rouleau", nom: "Rouleau" },
] as const;
export type Ouverture = (typeof OUVERTURES)[number]["cle"];

const LIENS = [navigation.retour, ...navigation.liens];
type Props = { fenetre: RefObject<HTMLDialogElement | null>; ouverture: Ouverture; choisir: (o: Ouverture) => void; whatsapp?: string };

export function MenuPrototype({ fenetre, ouverture, choisir, whatsapp }: Props) {
  // Changer d'ouverture rejoue l'animation, pour comparer sans refermer.
  const [tour, setTour] = useState(0);
  const [ouvert, setOuvert] = useState(false);
  const [sort, setSort] = useState(false);
  const minuterie = useRef(0);

  useEffect(() => {
    const f = fenetre.current!;
    const suivre = () => setOuvert(f.open);
    f.addEventListener("toggle", suivre);
    return () => f.removeEventListener("toggle", suivre);
  }, [fenetre]);

  /** Le menu se range avant de disparaître. */
  function fermer() {
    const f = fenetre.current!;
    setSort(true);
    clearTimeout(minuterie.current);
    const attente = matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 380;
    minuterie.current = window.setTimeout(() => {
      setSort(false);
      f.close();
    }, attente);
  }

  return (
    <dialog
      ref={fenetre}
      aria-label={navigation.menu}
      className="p-menu"
      data-ouverture={ouverture}
      data-sort={sort || undefined}
      onCancel={(e) => {
        if (e.target !== e.currentTarget) return;
        e.preventDefault();
        fermer();
      }}
      onClick={(e) => e.target === e.currentTarget && fermer()}
    >
      {ouvert && (
        <div key={`${ouverture}${tour}`} className="contents">
          <nav aria-label={navigation.nom} className="p-m-corps">
            {ouverture === "papyrus" && <Papyrus />}
            {ouverture === "escalier" && <Escalier />}
            {ouverture === "rouleau" && <Rouleau />}
          </nav>
          <button type="button" aria-label={navigation.fermer} onClick={fermer} className="p-points p-m-fermer" data-ouvert>
            <i />
            <i />
            <i />
          </button>
          <div className="p-m-pied">
            <EtreRappele emplacement="menu" whatsapp={whatsapp} className="bouton-plein w-full" />
            <fieldset className="p-segments">
              <legend className="sr-only">Ouverture du menu à comparer</legend>
              {OUVERTURES.map((o) => (
                <button
                  key={o.cle}
                  type="button"
                  aria-pressed={o.cle === ouverture}
                  onClick={() => {
                    choisir(o.cle);
                    setTour((t) => t + 1);
                  }}
                >
                  {o.nom}
                </button>
              ))}
            </fieldset>
          </div>
        </div>
      )}
    </dialog>
  );
}

function Papyrus() {
  return (
    <div className="p-papyrus">
      <div className="p-pa-feuille">
        <ul>
          {LIENS.map((l, i) => (
            <li key={l.href} style={{ "--i": i } as CSSProperties}>
              <Link href={l.href}>
                <Icone nom={l.icone} className="size-6" />
                {l.texte}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="p-pa-rouleau" aria-hidden="true">
        <div />
      </div>
    </div>
  );
}

/** Fait suivre une position (une marche, une face) au doigt, à la molette et au clavier. */
function useGlisser(nombre: number, pas: number, depart: number, boucle: boolean) {
  const cadre = useRef<HTMLDivElement>(null);
  const [actif, setActif] = useState(depart);
  const aller = useRef<(n: number) => void>(() => {});

  useEffect(() => {
    const c = cadre.current!;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const etat = { valeur: depart, cible: depart, vitesse: 0, tenu: false, y: 0, bouge: 0, image: 0, avant: 0 };
    const borner = (n: number) => (boucle ? n : Math.max(0, Math.min(nombre - 1, n)));
    const noter = () => setActif(((Math.round(etat.cible) % nombre) + nombre) % nombre);
    const tourner = (maintenant: number) => {
      const delta = Math.min(0.05, (maintenant - etat.avant) / 1000 || 0.016);
      etat.avant = maintenant;
      if (!etat.tenu) {
        // Un ressort : il dépasse un peu la position, puis se cale.
        etat.vitesse += ((etat.cible - etat.valeur) * 170 - etat.vitesse * 19) * delta;
        etat.valeur += etat.vitesse * delta;
      }
      if (calme) etat.valeur = etat.cible;
      c.style.setProperty("--p", etat.valeur.toFixed(4));
      etat.image = etat.tenu || Math.abs(etat.cible - etat.valeur) + Math.abs(etat.vitesse) > 0.002 ? requestAnimationFrame(tourner) : 0;
    };
    const lancer = () => {
      if (etat.image) return;
      etat.avant = performance.now();
      etat.image = requestAnimationFrame(tourner);
    };
    aller.current = (n) => {
      // Par le chemin le plus court quand la forme boucle.
      const tours = boucle ? Math.round((etat.cible - n) / nombre) * nombre : 0;
      etat.cible = borner(n + tours);
      noter();
      lancer();
    };
    const appuyer = (e: PointerEvent) => {
      etat.y = e.clientY;
      etat.bouge = 0;
      etat.tenu = true;
      etat.vitesse = 0;
    };
    const glisser = (e: PointerEvent) => {
      if (!etat.tenu) return;
      const dy = e.clientY - etat.y;
      etat.y = e.clientY;
      etat.bouge += Math.abs(dy);
      if (etat.bouge > 6 && !c.hasPointerCapture(e.pointerId)) c.setPointerCapture(e.pointerId);
      etat.vitesse = -dy / pas / 0.016;
      etat.valeur = boucle ? etat.valeur - dy / pas : Math.max(-0.4, Math.min(nombre - 0.6, etat.valeur - dy / pas));
      etat.cible = borner(Math.round(etat.valeur));
      noter();
      lancer();
    };
    const relacher = () => {
      if (!etat.tenu) return;
      etat.tenu = false;
      if (etat.bouge > 6) etat.cible = borner(Math.round(etat.valeur + Math.max(-2, Math.min(2, etat.vitesse * 0.09))));
      noter();
      lancer();
    };
    // Un glissement n'ouvre pas la page qui se trouve dessous.
    const cliquer = (e: MouseEvent) => {
      if (etat.bouge > 6) e.preventDefault();
      etat.bouge = 0;
    };
    let repos = 0;
    const molette = (e: WheelEvent) => {
      e.preventDefault();
      if (e.timeStamp - repos < 160 || Math.abs(e.deltaY) < 4) return;
      repos = e.timeStamp;
      aller.current(etat.cible + Math.sign(e.deltaY));
    };
    c.style.setProperty("--p", String(depart));
    c.addEventListener("pointerdown", appuyer);
    c.addEventListener("pointermove", glisser);
    c.addEventListener("pointerup", relacher);
    c.addEventListener("pointercancel", relacher);
    c.addEventListener("click", cliquer, true);
    c.addEventListener("wheel", molette, { passive: false });
    return () => {
      cancelAnimationFrame(etat.image);
      c.removeEventListener("pointerdown", appuyer);
      c.removeEventListener("pointermove", glisser);
      c.removeEventListener("pointerup", relacher);
      c.removeEventListener("pointercancel", relacher);
      c.removeEventListener("click", cliquer, true);
      c.removeEventListener("wheel", molette);
    };
  }, [nombre, pas, depart, boucle]);

  return { cadre, actif, aller: (n: number) => aller.current(n) };
}

function Escalier() {
  const { cadre, actif, aller } = useGlisser(LIENS.length, 84, 0, false);
  return (
    <div ref={cadre} className="p-escalier">
      <ul>
        {LIENS.map((l, i) => (
          <li key={l.href} style={{ "--i": i } as CSSProperties} data-actif={i === actif}>
            <span className="p-e-dessus" aria-hidden="true" />
            <Link href={l.href} onFocus={() => aller(i)} draggable={false}>
              <Icone nom={l.icone} className="size-6" />
              {l.texte}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Rouleau() {
  const { cadre, actif, aller } = useGlisser(6, 110, 1, true);
  // Six faces : cinq pages, et la marque sur la dernière.
  return (
    <div ref={cadre} className="p-rouleau">
      <div className="p-r-axe" aria-hidden="true" />
      <ul>
        {LIENS.map((l, i) => (
          <li key={l.href} style={{ "--i": i } as CSSProperties} data-actif={i === actif}>
            <Link href={l.href} onFocus={() => aller(i)} draggable={false}>
              <Icone nom={l.icone} className="size-7" />
              {l.texte}
            </Link>
          </li>
        ))}
        <li aria-hidden="true" style={{ "--i": 5 } as CSSProperties} data-actif={actif === 5}>
          <span>{navigation.menu}</span>
        </li>
      </ul>
      <div className="p-r-reperes">
        {LIENS.map((l, i) => (
          <button key={l.href} type="button" aria-label={`Tourner jusqu’à ${l.texte}`} aria-current={i === actif} onClick={() => aller(i)} />
        ))}
      </div>
    </div>
  );
}
