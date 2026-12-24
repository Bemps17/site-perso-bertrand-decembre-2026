import "server-only";
import PDFDocument from "pdfkit";
import { BF } from "@/components/ui/logo";
import { PDF, SORTE, PART } from "@/content/admin/documents";
import { jour, quand } from "@/lib/contact/affichage";
import type { Complet } from "./documents";
import { euros, ibanLisible, mentions, montantLigne, siretLisible, totaux, type Fige } from "./regles";

const NOIR = "#16131c";
const GRIS = "#5c5666";
const TRAIT = "#d9d5e0";
const ORANGE = "#e85d00";
const MARGE = 50;
const LARGEUR = 595.28 - 2 * MARGE;
const BAS = 841.89 - 70;

/** Les polices de base du PDF ne connaissent pas l'espace fine de « 1 234 € ». */
const propre = (texte: string) => texte.replace(/[\u202f\u2009]/g, "\u00a0").replace(/\r/g, "");
const quantite = (n: number) => new Intl.NumberFormat("fr-FR", { maximumFractionDigits: 2 }).format(n);
const leJour = (iso: string) => jour(new Date(`${iso}T12:00:00Z`));

/** Le document tel que le client le reçoit. Un brouillon porte la mention BROUILLON sur chaque page. */
export async function dessiner({ document: d, client, reglages, signature }: Omit<Complet, "lies" | "bloque">): Promise<Buffer> {
  const { contenu } = d;
  const fige: Fige = d.fige ?? { emetteur: reglages.emetteur, destinataire: client, mentions: mentions(d.sorte, reglages.emetteur), reference: null };
  const { emetteur: moi, destinataire: lui } = fige;
  const t = totaux(contenu);
  const nom = d.sorte === "facture" ? PART[d.part] : SORTE[d.sorte];
  const pdf = new PDFDocument({
    size: "A4",
    margins: { top: MARGE, bottom: 40, left: MARGE, right: MARGE },
    bufferPages: true,
    lang: "fr-FR",
    info: { Title: propre(`${nom} ${d.numero ?? ""}`.trim()), Author: moi.nom, ...(d.emisLe && { CreationDate: d.emisLe }) },
  });
  const morceaux: Buffer[] = [];
  const fini = new Promise<Buffer>((resolve, reject) => {
    pdf.on("data", (m: Buffer) => morceaux.push(m));
    pdf.on("end", () => resolve(Buffer.concat(morceaux)));
    pdf.on("error", reject);
  });

  const style = (taille: number, couleur = NOIR, gras = false) => pdf.font(gras ? "Helvetica-Bold" : "Helvetica").fontSize(taille).fillColor(couleur);
  const ecrire = (texte: string, x: number, y: number, width: number, align: "left" | "right" = "left") => {
    pdf.text(propre(texte), x, y, { width, align, lineGap: 2 });
    return pdf.y;
  };
  const place = (y: number, hauteur: number) => {
    if (y + hauteur <= BAS) return y;
    pdf.addPage();
    return MARGE;
  };
  const trait = (y: number) => pdf.moveTo(MARGE, y).lineTo(MARGE + LARGEUR, y).lineWidth(0.7).strokeColor(TRAIT).stroke();

  // En-tête : l'émetteur à gauche, le document à droite.
  pdf.save().translate(MARGE, MARGE).scale(0.13).path(BF).fill(ORANGE, "even-odd").restore();
  const droite = MARGE + LARGEUR / 2;
  style(24, NOIR, true);
  let y = ecrire(nom, droite - 40, MARGE - 2, LARGEUR / 2 + 40, "right") + 4;
  const reperes: [string, string | false][] = [
    [PDF.numero, d.numero ?? PDF.brouillon],
    [PDF.date, jour(d.emisLe ?? new Date())],
    [d.sorte === "devis" ? PDF.valable : PDF.payer, d.sorte !== "avoir" && d.limiteLe !== null && jour(d.limiteLe)],
    [d.part === "acompte" ? PDF.acompteLe : PDF.realise, d.sorte === "facture" && contenu.realiseLe !== "" && leJour(contenu.realiseLe)],
    [PDF.commande, contenu.commande],
  ];
  for (const [titre, valeur] of reperes) {
    if (!valeur) continue;
    style(10, GRIS);
    y = ecrire(`${titre} ${valeur}`, droite, y, LARGEUR / 2, "right");
  }

  style(11, NOIR, true);
  let gauche = ecrire(moi.nom, MARGE, MARGE + 48, LARGEUR / 2 - 10) + 1;
  style(9.5, GRIS);
  for (const ligne of [PDF.ei, moi.adresse, `${moi.codePostal} ${moi.ville}`, moi.siret ? `${PDF.siret} ${siretLisible(moi.siret)}` : moi.enCours && PDF.siretEnCours, moi.email, moi.telephone])
    if (ligne) gauche = ecrire(ligne, MARGE, gauche, LARGEUR / 2 - 10);

  y = Math.max(y + 14, MARGE + 100);
  style(9.5, GRIS);
  y = ecrire(PDF.pour, droite, y, LARGEUR / 2);
  style(11, NOIR, true);
  y = ecrire(lui.nom, droite, y, LARGEUR / 2) + 1;
  style(9.5, GRIS);
  for (const ligne of [lui.interlocuteur, lui.adresse, `${lui.codePostal} ${lui.ville}`.trim(), lui.siret && `${PDF.siret} ${siretLisible(lui.siret)}`])
    if (ligne) y = ecrire(ligne, droite, y, LARGEUR / 2);

  y = Math.max(y, gauche) + 26;
  if (contenu.titre) {
    style(14, NOIR, true);
    y = ecrire(contenu.titre, MARGE, y, LARGEUR) + 8;
  }
  if (fige.reference) {
    style(10);
    y = ecrire(PDF.annule(fige.reference.numero, leJour(fige.reference.le)), MARGE, y, LARGEUR) + 8;
  }

  // Tableau : une ligne ne se coupe jamais entre deux pages.
  const colonnes = [
    { x: MARGE, l: 265 },
    { x: MARGE + 270, l: 55 },
    { x: MARGE + 330, l: 75 },
    { x: MARGE + 410, l: LARGEUR - 410 },
  ];
  const rangee = (cases: readonly string[], a: number) => cases.forEach((c, i) => ecrire(c, colonnes[i]!.x, a, colonnes[i]!.l, i === 0 ? "left" : "right"));
  const entete = (a: number) => {
    style(9, GRIS, true);
    rangee(PDF.colonnes, a);
    trait(a + 15);
    return a + 23;
  };
  y = entete(place(y, 60));
  for (const l of contenu.lignes) {
    style(10.5, NOIR, true);
    const hNom = pdf.heightOfString(propre(l.nom), { width: 265, lineGap: 2 });
    style(9.5, GRIS);
    const hDetail = l.detail ? pdf.heightOfString(propre(l.detail), { width: 265, lineGap: 2 }) + 2 : 0;
    if (y + hNom + hDetail + 14 > BAS) {
      pdf.addPage();
      y = entete(MARGE);
    }
    style(10.5, NOIR, true);
    ecrire(l.nom, MARGE, y, 265);
    style(10.5);
    rangee(["", quantite(l.quantite), euros(l.prix), euros(montantLigne(l))], y);
    if (l.detail) {
      style(9.5, GRIS);
      ecrire(l.detail, MARGE, y + hNom + 2, 265);
    }
    y += hNom + hDetail + 7;
    trait(y);
    y += 8;
  }

  // Totaux.
  const sommes: [string, string][] = [];
  if (t.remise > 0) sommes.push([PDF.sousTotal, euros(t.sousTotal)], [contenu.remise.sorte === "pourcent" ? `${PDF.remise} ${contenu.remise.valeur} %` : PDF.remise, euros(-t.remise)]);
  sommes.push([PDF.total, euros(t.total)], ...contenu.deductions.map((x): [string, string] => [PDF.deduit(x.numero), euros(-x.montant)]));
  y = place(y + 4, sommes.length * 17 + 40);
  for (const [titre, valeur] of sommes) {
    style(10.5, GRIS);
    ecrire(titre, MARGE + 210, y, 195, "right");
    style(10.5);
    ecrire(valeur, colonnes[3]!.x, y, colonnes[3]!.l, "right");
    y += 17;
  }
  style(13, NOIR, true);
  ecrire(PDF.net[d.sorte], MARGE + 150, y + 3, 235, "right");
  style(13, ORANGE, true);
  y = ecrire(euros(t.net), MARGE + 390, y + 3, LARGEUR - 390, "right") + 18;

  const paragraphe = (texte: string, taille = 10, couleur = NOIR) => {
    style(taille, couleur);
    y = place(y, pdf.heightOfString(propre(texte), { width: LARGEUR, lineGap: 2 }));
    y = ecrire(texte, MARGE, y, LARGEUR) + 5;
  };
  if (d.sorte === "devis") {
    if (contenu.acompte > 0) paragraphe(PDF.acompte(contenu.acompte, euros(t.acompte)));
    if (contenu.delai) paragraphe(`${PDF.delai} : ${contenu.delai}`);
  }
  if (contenu.notes && d.sorte !== "avoir") paragraphe(contenu.notes);
  if (d.sorte === "facture" && moi.iban) paragraphe(`${PDF.virement} : IBAN ${ibanLisible(moi.iban)}${moi.bic ? `, BIC ${moi.bic}` : ""}`);
  y += 6;
  for (const m of fige.mentions) paragraphe(m, 8.5, GRIS);
  if (d.sorte === "devis") {
    y = place(y + 10, 95);
    style(9.5, GRIS);
    ecrire(signature ? PDF.signeEnLigne : PDF.signature, droite, y, LARGEUR / 2);
    pdf.roundedRect(droite, y + 16, LARGEUR / 2, 70, 5).lineWidth(0.7).strokeColor(TRAIT).stroke();
    if (signature) {
      style(13, NOIR, true);
      pdf.text(propre(signature.nom), droite + 12, y + 30, { width: LARGEUR / 2 - 24, height: 18, ellipsis: true });
      style(9.5, GRIS);
      ecrire(quand(signature.signeLe, new Date(0)), droite + 12, y + 50, LARGEUR / 2 - 24);
    }
  }

  const { count } = pdf.bufferedPageRange();
  for (let i = 0; i < count; i++) {
    pdf.switchToPage(i);
    // Écrire sous la marge ajouterait une page : on la lève le temps du pied.
    pdf.page.margins.bottom = 0;
    style(8.5, GRIS);
    ecrire([moi.nom, d.numero, count > 1 && PDF.page(i + 1, count)].filter(Boolean).join("  ·  "), MARGE, 805, LARGEUR);
    if (!d.numero) {
      pdf.save().rotate(-35, { origin: [297, 420] }).opacity(0.08);
      style(92, NOIR, true).text(PDF.brouillon, 0, 380, { width: 595, align: "center", lineBreak: false });
      pdf.restore();
    }
  }
  pdf.end();
  return fini;
}

export function reponsePdf(titre: string, pdf: Buffer): Response {
  const nom = titre.normalize("NFD").replace(/[^\w\s-]/g, "").trim().replace(/\s+/g, "-");
  return new Response(new Uint8Array(pdf), {
    headers: { "Content-Type": "application/pdf", "Content-Disposition": `inline; filename="${nom}.pdf"`, "Cache-Control": "private, no-store" },
  });
}
