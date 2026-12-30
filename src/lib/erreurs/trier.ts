import type { Sorte } from "@/content/admin/versions";

export type Erreur = { sorte: Sorte; lieu: string; code: string; trace: string };

const mot = (valeur: unknown) => (typeof valeur === "string" && /^[\w.-]{1,60}$/.test(valeur) ? valeur : undefined);

/**
 * Le message d'une erreur peut citer un numéro, un nom ou une requête entière : il n'est jamais gardé.
 * Restent le nom de l'erreur, son code technique et les endroits du code traversés.
 */
export function trier(sorte: Sorte, lieu: string, erreur: unknown): Erreur {
  const { name, code, cause, message, stack } = (erreur ?? {}) as Partial<Record<"name" | "code" | "cause" | "message" | "stack", unknown>>;
  const profond = (cause ?? {}) as { code?: unknown; name?: unknown };
  const codes = [mot(name) ?? "Error", mot(code) ?? mot(profond.code) ?? mot(profond.name)].filter(Boolean);
  const pile = typeof stack === "string" ? (typeof message === "string" && message ? stack.replaceAll(message, "") : stack) : "";
  const trace = pile
    .split("\n")
    .map((l) => /^\s+at (?:(?:async |new )?([\w$.<>[\] ]{1,80}) )?\(?(?:file:\/\/)?[^()\s]*?((?:src|chunks|node_modules|app)\/[^()\s:]{1,160}:\d+:\d+)\)?$/.exec(l))
    .filter((m) => m !== null)
    .slice(0, 4)
    .map((m) => [m[1]?.trim(), m[2]].filter(Boolean).join(" "))
    .join("\n");
  // Le modèle de l'adresse (/blog/[slug]), jamais l'adresse visitée.
  return { sorte, lieu: lieu.replace(/\/\([^)]*\)/g, "").replace(/\/(page|route)$/, "").slice(0, 120) || "/", code: [...new Set(codes)].join(" "), trace };
}

/** Ce que Next.js signale sans que rien soit cassé : un visiteur parti avant la fin, un appel sans connexion. */
export function sansGravite(erreur: unknown): boolean {
  const { name, message } = (erreur ?? {}) as { name?: unknown; message?: unknown };
  return name === "AbortError" || name === "ResponseAborted" || message === "Connexion requise" || message === "aborted";
}
