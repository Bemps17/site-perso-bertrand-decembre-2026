"use client";

import { Link } from "@payloadcms/ui";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import { Logo } from "@/components/ui/logo";
import { ENTREES, PLUS, SITE, SORTIE, estIci } from "./entrees";
import { Icone, type NomIcone } from "./icone";

type ATraiter = Partial<Record<NomIcone, number>>;

function Pastille({ nombre }: { nombre: number | undefined }) {
  if (!nombre) return null;
  return (
    <span className="pastille">
      {nombre}
      <span className="sr-only"> à traiter</span>
    </span>
  );
}

export function Menu({ aTraiter }: { aTraiter: ATraiter }) {
  const chemin = usePathname();
  const plus = useRef<HTMLDivElement>(null);
  useEffect(() => plus.current?.hidePopover?.(), [chemin]);
  const actif = (href: string) => (estIci(chemin, href) ? ("page" as const) : undefined);

  return (
    <>
      <nav className="colonne" aria-label="Administration">
        <Link href="/admin" className="colonne-marque" prefetch={false}>
          <Logo className="h-7 w-auto text-aube" />
          Mon site
        </Link>
        {[...ENTREES, ...PLUS].map((e) => (
          <Link key={e.href} href={e.href} aria-current={actif(e.href)} className="colonne-lien" prefetch={false}>
            <Icone nom={e.icone} />
            {e.texte}
            <Pastille nombre={aTraiter[e.icone]} />
          </Link>
        ))}
        <a href={SITE.href} target="_blank" rel="noreferrer" className="colonne-lien mt-auto">
          <Icone nom={SITE.icone} />
          {SITE.texte}
        </a>
        <Link href={SORTIE.href} className="colonne-lien" prefetch={false}>
          <Icone nom={SORTIE.icone} />
          {SORTIE.texte}
        </Link>
      </nav>

      <nav className="verre barre-onglets barre-admin" aria-label="Administration">
        {ENTREES.map((e) => (
          <Link key={e.href} href={e.href} aria-current={actif(e.href)} className="onglet" prefetch={false}>
            <Icone nom={e.icone} className="size-6" />
            {e.court ?? e.texte}
            <Pastille nombre={aTraiter[e.icone]} />
          </Link>
        ))}
        <button type="button" popoverTarget="menu-plus" className="onglet" data-actif={PLUS.some((e) => estIci(chemin, e.href))}>
          <Icone nom="plus" className="size-6" />
          Plus
          <Pastille nombre={PLUS.reduce((total, e) => total + (aTraiter[e.icone] ?? 0), 0)} />
        </button>
      </nav>
      <div ref={plus} id="menu-plus" popover="auto" className="menu-plus panneau-plus">
        {PLUS.map((e) => (
          <Link key={e.href} href={e.href} aria-current={actif(e.href)} className="colonne-lien" prefetch={false}>
            <Icone nom={e.icone} />
            {e.texte}
            <Pastille nombre={aTraiter[e.icone]} />
          </Link>
        ))}
        <a href={SITE.href} target="_blank" rel="noreferrer" className="colonne-lien">
          <Icone nom={SITE.icone} />
          {SITE.texte}
        </a>
        <Link href={SORTIE.href} className="colonne-lien" prefetch={false}>
          <Icone nom={SORTIE.icone} />
          {SORTIE.texte}
        </Link>
      </div>
    </>
  );
}
