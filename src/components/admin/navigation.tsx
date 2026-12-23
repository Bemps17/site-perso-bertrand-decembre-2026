import type { ServerProps } from "payload";
import { compterATraiter } from "@/lib/contact/demandes";
import { Menu } from "./menu";

/** Remplace le menu de Payload. */
export async function Navigation({ payload, user }: ServerProps) {
  if (!user) return null;
  return <Menu aTraiter={await compterATraiter(payload)} />;
}
