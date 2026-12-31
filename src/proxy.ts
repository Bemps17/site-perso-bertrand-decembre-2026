import { NextResponse, type NextRequest } from "next/server";

const POSTHOG = process.env.POSTHOG_ENVOI || "https://eu.i.posthog.com";

/** Ce qui ouvre un accès, chez nous ou chez Vercel. */
const PRIVES = /^(cookie|authorization|x-vercel-(oidc|sc|proxy)-.*)$/;

/**
 * La mesure passe par l'adresse du site : même règle de sécurité, et moins de blocages.
 * Le navigateur y joint alors les cookies du site. Ils s'arrêtent ici : celui de l'administration n'a rien à faire chez PostHog.
 */
export function proxy(requete: NextRequest) {
  const { pathname, search } = requete.nextUrl;
  const headers = new Headers([...requete.headers].filter(([nom]) => !PRIVES.test(nom)));
  const adresse = new URL(POSTHOG);
  // Posé sur une adresse déjà faite, le chemin ne peut pas désigner un autre site.
  adresse.pathname = pathname.slice("/ingest".length);
  adresse.search = search;
  return NextResponse.rewrite(adresse, { request: { headers } });
}

export const config = { matcher: "/ingest/:chemin*" };
