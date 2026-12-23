/** Une page est active avec toutes celles qu'elle contient ; l'accueil, seulement sur lui-même. */
export const estActive = (adresse: string, href: string) => (href === "/" ? adresse === "/" : adresse.startsWith(href));
