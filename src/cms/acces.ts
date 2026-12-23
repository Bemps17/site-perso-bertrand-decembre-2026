import type { Access } from "payload";

/** L'administration n'a qu'un niveau : connecté, ou rien. Le site lit la base sans passer par là. */
export const connecte: Access = ({ req }) => Boolean(req.user);
