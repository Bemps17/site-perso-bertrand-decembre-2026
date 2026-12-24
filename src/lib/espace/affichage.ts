import type { FichierAffiche } from "@/components/espace/fichiers";
import type { MessageAffiche } from "@/components/espace/conversation";
import { quand } from "@/lib/contact/affichage";
import type { Fichier, Message } from "./echanges";
import { tailleLisible } from "./regles";

export const messagesAffiches = (messages: Message[]): MessageAffiche[] => messages.map((m) => ({ ...m, le: quand(m.le) }));
export const fichiersAffiches = (fichiers: Fichier[]): FichierAffiche[] => fichiers.map((f) => ({ ...f, taille: tailleLisible(f.taille), le: quand(f.le) }));
