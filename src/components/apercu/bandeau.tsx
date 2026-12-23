import { draftMode } from "next/headers";
import { bandeauApercu as textes } from "@/content/site";

/** Rappelle à Bertrand qu'il regarde un brouillon, invisible pour les visiteurs. */
export async function BandeauApercu() {
  if (!(await draftMode()).isEnabled) return null;
  return (
    <div className="fixed inset-x-2 top-2 z-20 flex items-center justify-between gap-4 rounded-2xl bg-ombre px-4 py-2 shadow-lg shadow-black">
      <p>{textes.texte}</p>
      {/* Une adresse qui change un réglage : le lien simple évite que Next.js la charge d'avance. */}
      {/* eslint-disable-next-line @next/next/no-html-link-for-pages */}
      <a href="/apercu/quitter" className="inline-flex min-h-11 items-center font-semibold underline decoration-aube underline-offset-4">
        {textes.quitter}
      </a>
    </div>
  );
}
