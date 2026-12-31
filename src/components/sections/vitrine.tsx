"use client";

import Link from "next/link";
import { Fragment, useEffect, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";
import { Icone } from "@/components/ui/icone";
import { arrivee } from "@/content/accueil";
import { contact } from "@/content/contact";
import { metiers, TOUR, type Metier } from "@/content/accueil/metiers";
import { mesurer } from "@/lib/mesure";
import { decor, NEUTRE } from "@/scene/decor";

const PAUSE = 2600;

/** Un site miniature qui change de peau et de disposition selon le métier. La lumière du décor change avec lui.
 * Les dessins viennent du serveur : ils n'alourdissent pas le JavaScript de l'accueil. */
export function Vitrine({ dessins }: { dessins: Record<Metier["cle"], ReactNode> }) {
  const [choix, setChoix] = useState(0);
  const cadre = useRef<HTMLAnchorElement>(null);
  const rangee = useRef<HTMLDivElement>(null);
  const visite = useRef(0);
  const depart = useRef(0);
  const glisse = useRef(0);
  const metier = metiers[choix] ?? metiers[0];

  useEffect(() => {
    decor.teinte = metier.teinte;
  }, [metier]);

  // Garde le métier choisi au milieu de la rangée, sans jamais bouger la page.
  useEffect(() => {
    const liste = rangee.current!;
    const bouton = liste.children[choix] as HTMLElement;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    liste.scrollTo({ left: bouton.offsetLeft - (liste.clientWidth - bouton.offsetWidth) / 2, behavior: calme ? "instant" : "smooth" });
  }, [choix]);

  // Fait le tour des premiers métiers une seule fois, puis attend qu'on le touche.
  useEffect(() => {
    if (!matchMedia("(prefers-reduced-motion: reduce)").matches) {
      let n = 0;
      visite.current = window.setInterval(() => {
        // Au clavier aussi, le lien atteint ne change pas de destination.
        if (cadre.current!.parentElement!.matches(":focus-within")) return clearInterval(visite.current);
        setChoix(++n % TOUR);
        if (n === TOUR) clearInterval(visite.current);
      }, PAUSE);
    }
    return () => {
      clearInterval(visite.current);
      decor.teinte = NEUTRE;
    };
  }, []);

  // L'astre se lève entre les textes et la vitrine sur téléphone, au bout du titre sur ordinateur : jamais derrière un mot.
  useEffect(() => {
    const section = cadre.current!.closest("section")!;
    const textes = section.querySelector("[data-textes]")!;
    const placer = () => {
      const bas = textes.getBoundingClientRect().bottom + scrollY;
      // Le cadre serré des lignes, pas celui du bloc.
      const lignes = document.createRange();
      lignes.selectNodeContents(textes);
      const { left, top, right } = lignes.getBoundingClientRect();
      decor.texte = [left, top + scrollY, right, bas];
      if (innerWidth < innerHeight) {
        decor.x = undefined;
        const vitrine = cadre.current!.parentElement!.offsetTop;
        decor.vitrine = vitrine;
        decor.rayon = Math.min(74, Math.max(36, (vitrine - bas) * 0.38));
        // Au milieu de l'espace. S'il est trop petit, l'astre descend derrière la vitrine.
        decor.y = Math.max(bas + decor.rayon * 1.15, (bas + vitrine) / 2);
      } else {
        // Au bout du titre, sous sa première ligne : entier à l'écran, et l'horizon passe sous les textes.
        const colonne = cadre.current!.parentElement!.getBoundingClientRect().left;
        decor.vitrine = undefined;
        decor.rayon = Math.min(92, innerHeight * 0.095);
        decor.x = Math.min(right + decor.rayon * 0.9, colonne - decor.rayon * 1.3);
        decor.y = bas - decor.rayon * 0.2;
      }
      // L'image fixe a son propre astre : elle se cale dessus.
      const { style } = document.documentElement;
      style.setProperty("--astre", `${Math.round(decor.x === undefined ? Math.max(decor.y, bas + innerHeight * 0.075) : decor.y)}px`);
      style.setProperty("--astre-x", decor.x === undefined ? null : `${Math.round(decor.x)}px`);
    };
    const mesureur = new ResizeObserver(placer);
    mesureur.observe(section);
    mesureur.observe(textes);
    return () => {
      mesureur.disconnect();
      decor.x = decor.y = undefined;
    };
  }, []);

  const style = { "--m-couleur": metier.couleur, "--m-fond": metier.fond, "--m-encre": metier.encre } as CSSProperties;
  const lien =
    metier.cle === "autre"
      ? { href: "/essayer" }
      : { href: `/exemples/${metier.cle}/index.html`, target: "_blank", rel: "noopener", onClick: () => mesurer("demo_ouverte", { slug: metier.cle }) };
  const arreter = () => clearInterval(visite.current);
  const suivre = (e: PointerEvent<HTMLElement>) => {
    if (!e.buttons) return;
    glisse.current = e.clientX - depart.current;
    e.currentTarget.style.translate = `${glisse.current / 3}px`;
  };
  const lacher = (e: PointerEvent<HTMLElement>) => {
    e.currentTarget.style.translate = "";
    // Au-delà de 40 px, on passe au site voisin, en boucle.
    if (e.type === "pointerup" && Math.abs(glisse.current) > 40) setChoix((choix + (glisse.current < 0 ? 1 : metiers.length - 1)) % metiers.length);
  };
  return (
    <div className="vitrine-bloc">
      {/* Au clavier et à la lecture d'écran, le lien écrit sous la rangée mène au même endroit.
          Glisser sur le côté change de métier sans rien ouvrir.
          La visite s'arrête dès qu'on approche : le site ouvert est bien celui qu'on voit. */}
      <a {...lien} ref={cadre} className="vitrine" data-metier={metier.cle} data-forme={metier.forme} style={style} aria-hidden="true" tabIndex={-1} draggable={false}
        onPointerEnter={arreter}
        onPointerDown={(e) => {
          depart.current = e.clientX;
          glisse.current = 0;
          e.currentTarget.setPointerCapture(e.pointerId);
        }}
        onPointerMove={suivre}
        onPointerUp={lacher}
        onPointerCancel={lacher}
        onClickCapture={(e) => {
          if (Math.abs(glisse.current) > 8) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        <div className="vitrine-barre">
          <i /> <i /> <i />
        </div>
        <div className="vitrine-page">
          <div className="vitrine-image">
            <Fragment key={metier.cle}>{dessins[metier.cle]}</Fragment>
          </div>
          <div className="vitrine-texte">
            <b>{metier.titre}</b>
            <span>{metier.bouton}</span>
          </div>
          {metier.modules.map((m, i) => (
            <div key={i} className="vitrine-module" style={{ "--i": i } as CSSProperties}>
              {m}
            </div>
          ))}
        </div>
      </a>
      <div ref={rangee} className="metiers" role="group" aria-label={arrivee.choisir}>
        {metiers.map((m, i) => (
          <button
            key={m.cle}
            type="button"
            title={m.nom}
            aria-pressed={i === choix}
            onClick={() => {
              arreter();
              setChoix(i);
            }}
          >
            {dessins[m.cle]}
            <span>{m.nom}</span>
          </button>
        ))}
      </div>
      <div className="metiers-note">
        {metier.cle === "autre" ? (
          <Link href="/essayer" className="bouton-verre">
            {arrivee.essai}
            <Icone nom="avancer" />
          </Link>
        ) : (
          <a {...lien} className="bouton-verre">
            {arrivee.essayer}
            <span className="sr-only">
              {" "}: {metier.nom}
              {contact.nouvelOnglet}
            </span>
            <Icone nom="dehors" />
          </a>
        )}
      </div>
    </div>
  );
}
