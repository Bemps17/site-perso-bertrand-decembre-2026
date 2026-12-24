import type { ServerProps } from "payload";
import { compterClients } from "@/lib/clients/fiches";
import { compterATraiter } from "@/lib/contact/demandes";
import { Menu } from "./menu";

/** Remplace le menu de Payload. */
export async function Navigation({ payload, user }: ServerProps) {
  if (!user) return null;
  const [demandes, clients] = await Promise.all([compterATraiter(payload), compterClients(payload)]);
  return <Menu aTraiter={{ demandes, clients: clients.aFaire }} />;
}
