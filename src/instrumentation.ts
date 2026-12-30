import type { Instrumentation } from "next";

const SORTES = { render: "page", action: "action", route: "adresse", proxy: "adresse" } as const;

/** Chaque erreur du serveur que rien n'a rattrapée passe ici : elle est notée dans /admin/versions, sans son message. */
export const onRequestError: Instrumentation.onRequestError = async (erreur, _demande, { routePath, routeType }) => {
  if (process.env.NEXT_RUNTIME !== "nodejs") return;
  const [{ noterErreur }, { sansGravite }] = await Promise.all([import("./lib/erreurs/journal"), import("./lib/erreurs/trier")]);
  if (sansGravite(erreur)) return;
  await noterErreur(/^\/(\(payload\)\/)?admin/.test(routePath) && routeType === "render" ? "administration" : SORTES[routeType], routePath, erreur);
};
