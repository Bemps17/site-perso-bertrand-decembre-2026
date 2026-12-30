import type { ServerProps } from "payload";
import { JOURS_CONFIANCE } from "@/cms/appareils";
import { compterClients } from "@/lib/clients/fiches";
import { compterATraiter } from "@/lib/contact/demandes";
import { bilan } from "@/lib/documents/documents";
import { compterErreurs } from "@/lib/erreurs/lire";
import { Prolonger } from "./appareils";
import { Menu } from "./menu";

/** Remplace le menu de Payload. */
export async function Navigation({ payload, user }: ServerProps) {
  if (!user) return null;
  const [demandes, clients, factures, versions] = await Promise.all([compterATraiter(payload), compterClients(payload), bilan(payload), compterErreurs(payload)]);
  return (
    <>
      <Prolonger jours={JOURS_CONFIANCE} />
      <Menu aTraiter={{ demandes, clients: clients.aFaire, devis: factures.enRetard, versions }} />
    </>
  );
}
