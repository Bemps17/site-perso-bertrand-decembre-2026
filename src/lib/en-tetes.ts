/**
 * Passe à `true` seulement au lancement, avec l'accord écrit de Bertrand.
 * Tant que c'est `false`, les moteurs de recherche ne gardent aucune page.
 */
export const INDEXABLE: boolean = false;

type EnTete = { key: string; value: string };

export function politiqueDeContenu(developpement: boolean): string {
  return [
    "default-src 'self'",
    // Next.js écrit de petits scripts dans la page. Les autoriser un par un
    // obligerait à recalculer chaque page à chaque visite : voir DECISIONS.md.
    `script-src 'self' 'unsafe-inline'${developpement ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    "img-src 'self' data: blob:",
    "media-src 'self'",
    "font-src 'self'",
    `connect-src 'self'${developpement ? " ws:" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

export function enTetes(developpement: boolean): EnTete[] {
  return [
    { key: "Content-Security-Policy", value: politiqueDeContenu(developpement) },
    { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
    { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
    { key: "X-Content-Type-Options", value: "nosniff" },
    ...(INDEXABLE ? [] : [{ key: "X-Robots-Tag", value: "noindex, nofollow" }]),
  ];
}
