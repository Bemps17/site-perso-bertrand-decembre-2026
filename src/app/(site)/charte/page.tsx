import type { ReactNode } from "react";
import { Copier } from "@/components/charte/copier";
import { BoutonTechnique, Code, ModeTechnique } from "@/components/charte/technique";
import { PageSimple } from "@/components/page/page-simple";
import { Icone } from "@/components/ui/icone";
import { charte, contraste, couleur, couleurs, DOSSIER, rvb } from "@/content/charte";
import { metadonnees } from "@/lib/seo";
import "../../charte.css";

export const metadata = metadonnees({ titre: charte.recherche, description: charte.description, chemin: "/charte" });

const { logo, police, elements, imprimer, reprendre } = charte;

/** Ce qui est permis et ce qui ne l'est pas : une coche ou une croix, et le mot au-dessus. Jamais la couleur seule. */
function Regles({ permis, interdits }: { permis: readonly string[]; interdits?: readonly string[] }) {
  return (
    <div className="mt-10 grid gap-10 md:grid-cols-2">
      {([[charte.permis, permis, "valide"], [charte.interdit, interdits, "fermer"]] as const).map(
        ([titre, liste, icone]) =>
          liste && (
            <div key={titre}>
              <h3 className="text-2xl font-semibold">{titre}</h3>
              <ul className="mt-4 grid gap-3 text-lg">
                {liste.map((t) => (
                  <li key={t} className="flex gap-3">
                    <Icone nom={icone} className="mt-1 size-5 text-aube" />
                    {t}
                  </li>
                ))}
              </ul>
            </div>
          ),
      )}
    </div>
  );
}

function Partie({ cle, texte, children }: { cle: (typeof charte.sections)[number]["cle"]; texte: string; children: ReactNode }) {
  return (
    <section id={cle} aria-labelledby={`titre-${cle}`} className="mt-24 scroll-mt-24 md:mt-36">
      <h2 id={`titre-${cle}`} className="titre-section">
        {charte.sections.find((s) => s.cle === cle)!.titre}
      </h2>
      <p className="mt-5 max-w-[48ch] text-xl text-pretty">{texte}</p>
      {children}
    </section>
  );
}

// Des images simples : un SVG n'a rien à gagner au redimensionnement de Next.js.
// eslint-disable-next-line @next/next/no-img-element
const Dessin = ({ src, className = "" }: { src: string; className?: string }) => <img src={src} alt="" loading="lazy" className={className} />;

/** Un logo mis en situation : `data-effet` lui donne son fond et son ombre dans `charte.css`. */
function Planches({ liste, icone }: { liste: readonly { nom: string; effet: string; fichier: string }[]; icone: "valide" | "fermer" }) {
  return (
    <ul className="mt-5 grid grid-cols-2 gap-x-4 gap-y-6 md:grid-cols-3 md:gap-x-8">
      {liste.map((p) => (
        <li key={p.nom}>
          <div className="charte-planche" data-effet={p.effet}>
            <Dessin src={p.fichier} />
          </div>
          <p className="mt-2 flex gap-2">
            <Icone nom={icone} className="mt-0.5 size-5 text-aube" />
            {p.nom}
          </p>
        </li>
      ))}
    </ul>
  );
}

export default function Charte() {
  return (
    <PageSimple>
      <ModeTechnique>
        <h1 className="titre">{charte.titre}</h1>
        <p className="mt-6 max-w-[44ch] text-xl text-pretty md:text-2xl">{charte.texte}</p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href={DOSSIER} download className="bouton-plein">
            <Icone nom="telecharger" />
            {charte.telecharger}
          </a>
          <BoutonTechnique />
        </div>
        <p className="mt-3 text-brume">{charte.contenu}</p>
        <nav aria-label={charte.sommaire} className="mt-12 grid grid-cols-[repeat(auto-fit,minmax(9.5rem,1fr))] gap-x-6 md:flex md:flex-wrap md:gap-x-8">
          {charte.sections.map((s) => (
            <a key={s.cle} href={`#${s.cle}`} className="inline-flex min-h-12 items-center gap-2 font-semibold underline decoration-white/30 underline-offset-8 hover:decoration-aube">
              <Icone nom={s.icone} className="size-4.5 text-aube" />
              {s.titre}
            </a>
          ))}
        </nav>

        <Partie cle="logo" texte={logo.texte}>
          {logo.groupes.map((g) => (
            <div key={g.titre} className="mt-14">
              <h3 className="text-3xl font-semibold md:text-4xl">{g.titre}</h3>
              <p className="mt-3 max-w-[52ch] text-lg text-pretty">{g.texte}</p>
              <ul className="mt-7 grid gap-x-8 gap-y-10 md:grid-cols-2">
                {g.versions.map((v) => (
                  <li key={v.nom}>
                    <div className="charte-logos" data-long={v.sombre.includes("signature") || undefined}>
                      <div className="bg-[#07060d]">
                        <Dessin src={v.sombre} />
                      </div>
                      <div className="bg-[#f2eff7]">
                        <Dessin src={v.clair} />
                      </div>
                    </div>
                    <h4 className="mt-4 text-xl font-semibold">{v.nom}</h4>
                    <p className="mt-1 max-w-[44ch] text-lg text-brume">{v.usage}</p>
                  </li>
                ))}
              </ul>
            </div>
          ))}
          <div className="mt-16 grid items-center gap-8 md:grid-cols-2">
            <div className="charte-vide bg-[#07060d]">
              <Dessin src={logo.groupes[0].versions[0].sombre} />
            </div>
            <div>
              <h3 className="text-2xl font-semibold">{logo.vide.titre}</h3>
              <p className="mt-2 max-w-[40ch] text-lg">{logo.vide.texte}</p>
            </div>
          </div>
          <Regles permis={logo.permis} />
          <h3 className="mt-12 text-2xl font-semibold">{logo.ombre.titre}</h3>
          <p className="mt-2 max-w-[52ch] text-lg text-pretty">{logo.ombre.texte}</p>
          <Planches liste={logo.ombre.exemples} icone="valide" />
          <h3 className="mt-12 text-2xl font-semibold">{charte.interdit}</h3>
          <Planches liste={logo.interdits} icone="fermer" />
          <Code>{`<img src="bf-orange.svg" alt="Bertrand Fouquet" width="48" height="48">\n<img src="cameleon-orange.svg" alt="" width="96" height="96">\n\n<!-- Onglet du navigateur -->\n<link rel="icon" href="icone.svg" type="image/svg+xml">\n\n/* Ombre permise : fond blanc, puis photo */\nfilter: drop-shadow(0 2px 4px rgb(0 0 0 / 0.4));\nfilter: drop-shadow(0 0 2px rgb(0 0 0 / 0.7)) drop-shadow(0 3px 10px rgb(0 0 0 / 0.7));`}</Code>
        </Partie>

        <Partie cle="couleurs" texte={charte.couleurs.texte}>
          <div className="charte-parts" aria-hidden="true">
            <i />
            <i />
            <i />
          </div>
          <p className="mt-3 text-brume">
            {charte.couleurs.parts} {charte.couleurs.toucher}
          </p>
          <ul className="mt-10 grid gap-x-8 gap-y-10 sm:grid-cols-2 lg:grid-cols-3">
            {couleurs.map((c) => (
              <li key={c.cle}>
                <div className="h-28 rounded-2xl ring-1 ring-white/20 ring-inset" style={{ background: c.hex }} />
                <h3 className="mt-3 text-2xl font-semibold">{c.nom}</h3>
                <p className="max-w-[34ch] text-brume">{c.usage}</p>
                <dl className="mt-2 grid grid-cols-[4.5rem_1fr] items-center">
                  {([["Écran", c.hex], ["RVB", rvb(c.hex)], ["CMJN", c.cmjn.join(" ")]] as const).map(([nom, valeur]) => (
                    <div key={nom} className="contents">
                      <dt className="text-brume">{nom}</dt>
                      <dd>
                        <Copier valeur={valeur} className="font-semibold" />
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <h3 className="mt-14 text-2xl font-semibold">{charte.couleurs.lisible}</h3>
          <p className="mt-2 text-brume">{charte.couleurs.exception}</p>
          <ul className="mt-5 grid gap-3 md:grid-cols-2">
            {charte.couleurs.paires.map(({ fond, texte, permis }) => {
              const [f, t] = [couleur(fond), couleur(texte)];
              return (
                <li key={fond + texte} className="flex items-center gap-4">
                  <span className="grid h-14 w-28 shrink-0 place-items-center rounded-xl text-xl font-bold ring-1 ring-white/20 ring-inset" style={{ background: f.hex, color: t.hex }} aria-hidden="true">
                    Aa
                  </span>
                  <Icone nom={permis ? "valide" : "fermer"} className="size-5 text-aube" />
                  <span>
                    {t.nom} sur {f.nom.toLowerCase()} : {permis ? charte.couleurs.oui : charte.couleurs.non}
                    <span className="block text-brume">contraste {contraste(f.hex, t.hex).toLocaleString("fr-FR", { maximumFractionDigits: 1 })}</span>
                  </span>
                </li>
              );
            })}
          </ul>
          <Code>{`:root {\n${couleurs.map((c) => `  --${c.cle}: ${c.hex};`).join("\n")}\n}`}</Code>
        </Partie>

        <Partie cle="police" texte={police.texte}>
          <dl className="mt-12 grid gap-10">
            {police.tailles.map((t) => (
              <div key={t.nom} className="border-t border-white/15 pt-6">
                <dt className={t.classe}>{police.exemple}</dt>
                <dd className="mt-3 text-brume">
                  <b className="text-lune">{t.nom}.</b> {t.detail}
                </dd>
              </div>
            ))}
          </dl>
          <p className="mt-10 max-w-[56ch] text-lg">{police.licence}</p>
          <Regles permis={police.permis} interdits={police.interdits} />
          <Code>{`h1 {\n  font-family: Archivo, system-ui, sans-serif;\n  font-weight: 700;\n  font-stretch: 118%;\n  line-height: 0.98;\n  letter-spacing: -0.02em;\n  text-wrap: balance;\n}`}</Code>
        </Partie>

        <Partie cle="elements" texte={elements.texte}>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <span className="bouton-plein pointer-events-none">
              {elements.principal}
              <Icone nom="avancer" />
            </span>
            <span className="bouton-verre pointer-events-none">{elements.secondaire}</span>
          </div>
          <p className="mt-10 text-lg">{elements.icones}</p>
          <div className="mt-4 flex flex-wrap gap-6 text-aube" aria-hidden="true">
            {(["site", "appli", "rappel", "devis", "identite", "agenda", "lieu", "vite"] as const).map((n) => (
              <Icone key={n} nom={n} className="size-8" />
            ))}
          </div>
          <Regles permis={elements.permis} interdits={elements.interdits} />
          <Code>{`.bouton {\n  min-height: 52px;\n  border-radius: 13px;\n  font-weight: 650;\n  color: #07060D;\n  background: linear-gradient(#FF9A52, #F97316 45%, #E85F06);\n}`}</Code>
        </Partie>

        <Partie cle="imprimer" texte={imprimer.texte}>
          <dl className="mt-10 grid gap-x-12 md:grid-cols-2">
            {imprimer.regles.map((r) => (
              <div key={r.nom} className="border-t border-white/15 py-5">
                <dt className="text-2xl font-semibold">{r.nom}</dt>
                <dd className="mt-1 max-w-[44ch] text-lg text-brume">{r.texte}</dd>
              </div>
            ))}
          </dl>
          <p className="plaque mt-8 flex max-w-3xl gap-4 p-6 text-lg">
            <Icone nom="retenir" className="mt-0.5 size-6 text-aube" />
            {imprimer.alerte}
          </p>
        </Partie>

        <Partie cle="reprendre" texte={reprendre.texte}>
          <ol className="mt-10 grid max-w-3xl list-decimal gap-4 pl-6 text-lg marker:font-bold marker:text-aube">
            {reprendre.etapes.map((e) => (
              <li key={e} className="pl-2">
                {e}
              </li>
            ))}
          </ol>
          <a href={DOSSIER} download className="bouton-verre mt-10">
            <Icone nom="telecharger" />
            {charte.telecharger}
          </a>
          <Code>{`@import "tailwindcss";\n@import "./design-system.css";\n\n/* Puis, pour une autre marque, dans design-system.css : */\n--color-orange: #…;\n--color-nuit: #…;\n--color-lune: #…;`}</Code>
        </Partie>
      </ModeTechnique>
    </PageSimple>
  );
}
