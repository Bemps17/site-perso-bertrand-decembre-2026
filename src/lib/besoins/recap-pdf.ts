import "server-only";
import PDFDocument from "pdfkit";
import { BF } from "@/components/ui/logo";
import { QUESTION } from "@/content/besoins/questions";
import { RECAP } from "@/content/besoins/export";
import { jour } from "@/lib/contact/affichage";
import { euros } from "@/lib/documents/regles";
import type { Besoin } from "./besoins";
import { enClair, questionsPosees, seulementLibre } from "./saisie";

const MARGE = 50;
const LARGEUR = 595.28 - 2 * MARGE;
const BAS = 841.89 - 70;
/** Les polices de base du PDF ne connaissent ni l'espace fine, ni les émojis. */
const propre = (t: string) => t.replace(/[\u202f\u2009]/g, "\u00a0").replace(/\r/g, "").replace(/\p{Extended_Pictographic}|\ufe0f|\u200d/gu, "");

/** À remettre au client : ses réponses, et la proposition seulement si Bertrand l'a validée. Ni alertes, ni coûts calculés, ni notes. */
export function dessinerRecap(b: Besoin, auteur: string): Promise<Buffer> {
  const pdf = new PDFDocument({ size: "A4", margins: { top: MARGE, bottom: 40, left: MARGE, right: MARGE }, bufferPages: true, lang: "fr-FR", info: { Title: propre(`${RECAP.titre} ${b.reference}`), Author: auteur } });
  const morceaux: Buffer[] = [];
  const fini = new Promise<Buffer>((oui, non) => {
    pdf.on("data", (m: Buffer) => morceaux.push(m));
    pdf.on("end", () => oui(Buffer.concat(morceaux)));
    pdf.on("error", non);
  });
  let y = MARGE;
  const ecrire = (texte: string, taille: number, { couleur = "#16131c", gras = false, apres = 4, suite = 0 } = {}) => {
    pdf.font(gras ? "Helvetica-Bold" : "Helvetica").fontSize(taille).fillColor(couleur);
    const haut = pdf.heightOfString(propre(texte), { width: LARGEUR, lineGap: 2 });
    // Un titre ne reste pas seul en bas de page ; un texte plus long qu'une page se coupe tout seul.
    if (y + Math.min(haut, BAS - MARGE) + suite > BAS) {
      pdf.addPage();
      y = MARGE;
    }
    pdf.text(propre(texte), MARGE, y, { width: LARGEUR, lineGap: 2 });
    y = pdf.y + apres;
  };
  const gris = "#5c5666";
  const titre = (t: string) => { y += 14; ecrire(t, 15, { gras: true, apres: 8, suite: 50 }); };

  pdf.save().translate(MARGE, MARGE).scale(0.13).path(BF).fill("#e85d00", "even-odd").restore();
  y += 52;
  ecrire(RECAP.titre, 22, { gras: true });
  ecrire([b.nomClient, b.reference, jour(b.valideLe ?? b.modifieLe)].join("  ·  "), 10, { couleur: gris, apres: 6 });
  if (b.reponses.libre?.trim()) {
    titre(RECAP.libre);
    ecrire(b.reponses.libre.trim(), 11, { apres: 6 });
  }
  if (!seulementLibre(b.reponses)) {
    titre(RECAP.reponses);
    for (const q of questionsPosees(b.reponses)) {
      ecrire(QUESTION[q], 9.5, { couleur: gris, apres: 1, suite: 20 });
      ecrire(enClair(b.reponses, q) || RECAP.sansReponse, 11, { gras: true, apres: 8 });
    }
  }
  if (b.valideLe && b.proposition) {
    titre(RECAP.proposition);
    for (const p of b.proposition.projets.filter((x) => x.garde)) {
      ecrire(p.nom, 12, { gras: true, apres: 1, suite: 90 });
      ecrire(p.prix === null ? RECAP.aChiffrer : euros(p.prix), 11, { couleur: "#b84a00", gras: true });
      if (p.texte) ecrire(p.texte, 11, { apres: 12 });
    }
  }
  const { count } = pdf.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    pdf.switchToPage(i);
    pdf.page.margins.bottom = 0;
    pdf.font("Helvetica").fontSize(8.5).fillColor(gris).text([auteur, RECAP.pied, count > 1 && RECAP.page(i + 1, count)].filter(Boolean).join("  ·  "), MARGE, 805, { width: LARGEUR });
  }
  pdf.end();
  return fini;
}
