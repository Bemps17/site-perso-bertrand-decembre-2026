"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { EtreRappele } from "@/components/contact/etre-rappele";
import { LienWhatsapp } from "@/components/contact/lien-whatsapp";
import { Icone } from "@/components/ui/icone";
import { navigation, site } from "@/content/site";
import { Cameleon } from "./cameleon";
import { Ciel, type Cadre, type Mode, type Teinte } from "./ciel";
import { MenuPrototype, OUVERTURES, type Ouverture } from "./menu";
import { TitrePeau } from "./peau";
import { heros, metiers, NEUTRE } from "./textes";
import { Vitrine } from "./vitrine";

const NOMS: Record<Cadre, string> = { 1: "Le grand lever", 2: "La peau", 3: "Le métier" };

export function Maquettes({ whatsapp, children }: { whatsapp?: string; children: ReactNode }) {
  const [cadre, setCadre] = useState<Cadre>(1);
  const [mode, setMode] = useState<Mode>("sombre");
  const [ouverture, setOuverture] = useState<Ouverture>("papyrus");
  const [pret, setPret] = useState(false);
  const [images, setImages] = useState<number>();
  const [metier, setMetier] = useState(0);
  const [verre, setVerre] = useState(false);
  const teinte = useRef<Teinte>(NEUTRE);
  const menu = useRef<HTMLDialogElement>(null);
  const onImages = useCallback((n: number) => setImages(n), []);

  useEffect(() => {
    const lire = requestAnimationFrame(() => {
      const p = new URLSearchParams(location.search);
      const c = Number(p.get("maquette"));
      if (c === 2 || c === 3) setCadre(c);
      if (p.get("mode") === "clair") setMode("clair");
      const o = OUVERTURES.find((x) => x.cle === p.get("menu"));
      setOuverture(o?.cle ?? OUVERTURES[c === 2 || c === 3 ? c - 1 : 0]!.cle);
      setPret(true);
    });
    const defiler = () => setVerre(scrollY > innerHeight * 0.55);
    addEventListener("scroll", defiler, { passive: true });
    return () => {
      cancelAnimationFrame(lire);
      removeEventListener("scroll", defiler);
    };
  }, []);

  useEffect(() => {
    if (!pret) return;
    document.documentElement.dataset.mode = mode;
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", mode === "clair" ? "#e9f1fa" : "#07060d");
    history.replaceState(null, "", `?maquette=${cadre}&menu=${ouverture}&mode=${mode}`);
  }, [pret, mode, cadre, ouverture]);

  useEffect(() => {
    teinte.current = cadre === 3 ? metiers[metier]!.teinte : NEUTRE;
  }, [cadre, metier]);

  // Le site change de peau tout seul une fois, puis attend qu'on le touche.
  const touche = useRef(false);
  useEffect(() => {
    if (cadre !== 3 || !pret || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    touche.current = false;
    let n = 0;
    const tour = setInterval(() => {
      if (touche.current || ++n > metiers.length) return clearInterval(tour);
      setMetier(n % metiers.length);
    }, 2600);
    return () => clearInterval(tour);
  }, [cadre, pret]);

  function comparer(c: Cadre) {
    setCadre(c);
    setMetier(0);
    setOuverture(OUVERTURES[c - 1]!.cle);
    scrollTo({ top: 0, behavior: "instant" });
  }

  const contact = (
    <div className="p-contact">
      <EtreRappele emplacement="hero" whatsapp={whatsapp} />
      {whatsapp && <LienWhatsapp href={whatsapp} emplacement="hero" />}
    </div>
  );
  const nom = <span className="p-nom">{heros.nom} </span>;
  const liens = navigation.liens.map((l) => (
    <Link key={l.href} href={l.href} className="p-b-lien">
      {l.texte}
    </Link>
  ));
  const rappel = (
    <EtreRappele emplacement="entete" whatsapp={whatsapp} className={`p-b-rappel ${verre ? "bouton-plein" : "p-b-rappel-verre"}`} />
  );
  const points = (
    <button type="button" aria-label={navigation.ouvrir} aria-haspopup="dialog" className="p-points" onClick={() => menu.current?.showModal()}>
      <i />
      <i />
      <i />
    </button>
  );
  const marque = (
    <Link href="/" aria-label={navigation.accueil} className="p-b-marque">
      <Cameleon />
    </Link>
  );

  return (
    <div data-maquette={cadre} data-pret={pret}>
      {pret && <Ciel mode={mode} cadre={cadre} teinte={teinte} onImages={onImages} />}
      <header key={`b${cadre}`} className="p-barre">
        {cadre === 1 && (
          <div className="p-verre p-ilot">
            {marque}
            <span className="p-b-nom">{site.nom}</span>
            <nav aria-label={navigation.nom}>{liens}</nav>
            {rappel}
            {points}
          </div>
        )}
        {cadre === 2 && (
          <>
            <div className="p-verre p-ilot">{marque}</div>
            <div className="p-verre p-ilot">
              <nav aria-label={navigation.nom}>{liens}</nav>
              {rappel}
              {points}
            </div>
          </>
        )}
        {cadre === 3 && (
          <div className="p-verre p-ilot">
            {rappel}
            <nav aria-label={navigation.nom}>{liens.slice(0, 2)}</nav>
            {marque}
            <nav aria-label={`${navigation.nom}, suite`}>{liens.slice(2)}</nav>
            {points}
          </div>
        )}
      </header>
      <MenuPrototype fenetre={menu} ouverture={ouverture} choisir={setOuverture} whatsapp={whatsapp} />

      <main className="overflow-x-clip">
        <section key={`h${cadre}`} className="p-heros">
          {cadre === 1 && (
            <>
              <h1>
                <span className="p-nom">
                  {heros.nom.split(" ").map((mot, i) => (
                    <span key={mot} style={{ "--i": i } as CSSProperties}>
                      {mot}{" "}
                    </span>
                  ))}
                </span>
                <span className="p-totem">{heros.totem.join(" ")}</span>
              </h1>
              <p>{heros.suite}</p>
              {contact}
            </>
          )}
          {cadre === 2 && (
            <>
              <h1>
                {nom}
                <TitrePeau lignes={heros.totem} mode={mode} />
              </h1>
              <p>{heros.suite}</p>
              {contact}
            </>
          )}
          {cadre === 3 && (
            <>
              <div className="p-propos">
                <h1>
                  {nom}
                  <span className="p-totem">{heros.totem.join(" ")}</span>
                </h1>
                <p>{heros.suite}</p>
                {contact}
              </div>
              <div className="p-demo">
                <Vitrine metier={metiers[metier]!} />
                <div className="p-segments" role="group" aria-label="Voir le site s’adapter à un métier">
                  {metiers.map((m, i) => (
                    <button
                      key={m.cle}
                      type="button"
                      aria-pressed={i === metier}
                      onClick={() => {
                        touche.current = true;
                        setMetier(i);
                      }}
                    >
                      {m.nom}
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}
        </section>
        {children}
        <div className="h-24" />
      </main>

      {/* Réglages de comparaison : ils ne feront pas partie du site. */}
      <aside className="p-reglages" aria-label="Comparer les maquettes">
        <div className="p-segments">
          {([1, 2, 3] as const).map((c) => (
            <button key={c} type="button" aria-pressed={c === cadre} aria-label={`Maquette ${c} : ${NOMS[c]}`} onClick={() => comparer(c)}>
              {c}
            </button>
          ))}
        </div>
        <span className="p-re-nom">
          {NOMS[cadre]}
          <small>{images === undefined ? "…" : `${images} images/s`}</small>
        </span>
        <button type="button" className="p-re-mode" onClick={() => setMode(mode === "clair" ? "sombre" : "clair")}>
          <Icone nom={mode === "clair" ? "nuit" : "jour"} />
          {mode === "clair" ? "Sombre" : "Clair"}
        </button>
      </aside>
    </div>
  );
}
