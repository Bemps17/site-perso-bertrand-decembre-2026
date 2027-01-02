import config from "@payload-config";
import { getPayload } from "payload";
import { besoinsAExporter, lireReleves } from "@/lib/besoins/besoins";
import { enCsv, enJson, pourClaude } from "@/lib/besoins/export";
import { jourDe } from "@/lib/clients/regles";

const TYPES = { md: "text/markdown", json: "application/json", csv: "text/csv" } as const;

/** Un questionnaire (`?id=`) ou tous, en `md`, `json` ou `csv`. Sans nom, e-mail ni téléphone. */
export async function GET(requete: Request) {
  const payload = await getPayload({ config });
  const { user } = await payload.auth({ headers: requete.headers });
  if (!user) return new Response("Connexion requise", { status: 401 });
  const { searchParams } = new URL(requete.url);
  const format = searchParams.get("format") ?? "";
  const id = searchParams.get("id");
  if (!Object.hasOwn(TYPES, format) || (id !== null && !/^\d{1,9}$/.test(id))) return new Response("Demande incorrecte", { status: 400 });
  const besoins = await besoinsAExporter(payload, id === null ? undefined : Number(id));
  if (id !== null && besoins.length === 0) return new Response("Questionnaire introuvable", { status: 404 });
  const releves = await lireReleves(payload);
  const contenu = format === "csv" ? enCsv(besoins) : format === "json" ? enJson(besoins, releves) : pourClaude(besoins, releves);
  const nom = id === null ? `besoins-${jourDe(new Date())}` : besoins[0]!.reference;
  return new Response(contenu, {
    headers: { "Content-Type": `${TYPES[format as keyof typeof TYPES]}; charset=utf-8`, "Content-Disposition": `attachment; filename="${nom}.${format}"`, "Cache-Control": "no-store" },
  });
}
