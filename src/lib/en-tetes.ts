/**
 * Passe à `true` seulement au lancement, avec l'accord écrit de Bertrand.
 * Tant que c'est `false`, les moteurs de recherche ne gardent aucune page.
 */
export const INDEXABLE: boolean = false;

type EnTete = { key: string; value: string };

/** `stockage` : adresse des images, ouverte seulement à l'administration et à l'espace client, qui envoient leurs fichiers sans détour. */
export function politiqueDeContenu(developpement: boolean, stockage = ""): string {
  const images = stockage && ` ${new URL(stockage).origin}`;
  return [
    "default-src 'self'",
    // Next.js écrit de petits scripts dans la page. Les autoriser un par un
    // obligerait à recalculer chaque page à chaque visite : voir DECISIONS.md.
    `script-src 'self' 'unsafe-inline'${developpement ? " 'unsafe-eval'" : ""}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${images}`,
    "media-src 'self'",
    "font-src 'self'",
    `connect-src 'self'${images}${developpement ? " ws:" : ""}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self'",
    "frame-ancestors 'none'",
  ].join("; ");
}

/** L'administration et l'espace client : hors des moteurs de recherche, et sans dire leur adresse aux autres sites. */
export function enTetesPrives(developpement: boolean, stockage?: string): EnTete[] {
  return [
    { key: "Content-Security-Policy", value: politiqueDeContenu(developpement, stockage) },
    { key: "Referrer-Policy", value: "same-origin" },
    { key: "X-Robots-Tag", value: "noindex, nofollow" },
  ];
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
