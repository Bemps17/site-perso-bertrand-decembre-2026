import { WebStandardStreamableHTTPServerTransport } from "@modelcontextprotocol/sdk/server/webStandardStreamableHttp.js";
import { ouvrirPayload } from "@/lib/espace/base";
import { cleValable } from "@/lib/ia/acces";
import { serveurIA } from "@/lib/ia/outils";

export const maxDuration = 60;

/** L'adresse que l'IA du propriétaire appelle (protocole MCP). Sans état : chaque appel revérifie la clé. */
export async function POST(requete: Request) {
  const payload = await ouvrirPayload();
  if (!(await cleValable(payload, requete.headers.get("authorization")))) return new Response("Clé requise", { status: 401 });
  const serveur = serveurIA(payload, new URL(requete.url).origin);
  const transport = new WebStandardStreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  await serveur.connect(transport);
  const reponse = await transport.handleRequest(requete);
  reponse.headers.set("Cache-Control", "no-store");
  return reponse;
}
