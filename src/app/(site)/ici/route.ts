import type { NextRequest } from "next/server";

/**
 * D'où vient la visite, à l'échelle de la ville. Vercel le déduit de l'adresse IP, qui n'est ni lue ni gardée ici.
 * Connecté à l'administration, c'est Bertrand : ses visites ne comptent pas.
 */
export function GET(requete: NextRequest) {
  const entetes = { "Cache-Control": "private, no-store" };
  if (requete.cookies.has("payload-token")) return new Response(null, { status: 204, headers: entetes });
  const ville = requete.headers.get("x-vercel-ip-city");
  const pays = requete.headers.get("x-vercel-ip-country");
  return Response.json({ ville: ville ? decoder(ville) : null, pays }, { headers: entetes });
}

/** Vercel code les accents. */
function decoder(ville: string): string {
  try {
    return decodeURIComponent(ville).slice(0, 80);
  } catch {
    return ville.slice(0, 80);
  }
}
