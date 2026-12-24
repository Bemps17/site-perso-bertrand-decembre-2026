import "server-only";
import config from "@payload-config";
import { headers } from "next/headers";
import { getPayload, type Payload } from "payload";

/** Une action serveur est une adresse publique : chacune commence par revérifier qui l'appelle. */
export async function exigerConnexion(): Promise<Payload> {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: await headers() });
  if (!user) throw new Error("Connexion requise");
  return payload;
}
