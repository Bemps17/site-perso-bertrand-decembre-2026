import { contact } from "@/content/contact";

/** Lien WhatsApp avec un premier message prêt, ou rien tant qu'aucun numéro n'est fourni. */
export function lienWhatsapp(numero = process.env.WHATSAPP_NUMERO): string | undefined {
  const chiffres = numero?.replace(/\D/g, "");
  return chiffres ? `https://wa.me/${chiffres}?text=${encodeURIComponent(contact.messageWhatsapp)}` : undefined;
}
