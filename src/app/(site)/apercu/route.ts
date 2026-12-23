import config from "@payload-config";
import { draftMode } from "next/headers";
import { redirect } from "next/navigation";
import { getPayload } from "payload";

/** Montre un brouillon sur le site, seulement à une personne connectée à l'administration. */
export async function GET(requete: Request) {
  const page = new URL(requete.url).searchParams.get("page") ?? "/";
  if (!/^\/[a-z0-9/-]*$/.test(page) || page.startsWith("//")) return new Response("Adresse refusée", { status: 400 });
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) redirect("/admin/login");
  (await draftMode()).enable();
  redirect(page);
}
