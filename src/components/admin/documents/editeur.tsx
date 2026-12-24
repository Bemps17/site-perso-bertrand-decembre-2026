"use client";

import { Link } from "@payloadcms/ui";
import { useActionState, useRef, useState, type InputHTMLAttributes } from "react";
import { EDITEUR, GROUPES, type Groupe, type Prestation } from "@/content/admin/documents";
import type { Document } from "@/lib/documents/documents";
import { centimes, euros, totaux, type Remise, type Saisie } from "@/lib/documents/regles";
import { BoutonEnvoi } from "../clients/bouton";
import { Icone } from "../icone";
import { garderBrouillon } from "./actions";

type LigneEcrite = { cle: number; nom: string; detail: string; quantite: string; prix: string };
const enSaisie = (c: number) => (c % 100 === 0 ? String(c / 100) : (c / 100).toFixed(2)).replace(".", ",");
const decimal = (v: string) => (/^\d{1,4}([.,]\d{1,2})?$/.test(v.trim()) ? Number(v.trim().replace(",", ".")) : NaN);

function Champ({ id, label, faux, ...reste }: { id: string; label: string; faux?: boolean } & InputHTMLAttributes<HTMLInputElement>) {
  return (
    <div className="champ">
      <label htmlFor={id}>{label}</label>
      <input id={id} autoComplete="off" aria-invalid={faux || undefined} {...reste} />
    </div>
  );
}

export function Editeur({ document: d, prestations }: { document: Document; prestations: Prestation[] }) {
  const { contenu: c } = d;
  const [etat, envoyer] = useActionState(garderBrouillon, {});
  const cle = useRef(c.lignes.length);
  const [lignes, setLignes] = useState<LigneEcrite[]>(() => c.lignes.map((l, i) => ({ cle: i, nom: l.nom, detail: l.detail, quantite: String(l.quantite).replace(".", ","), prix: enSaisie(l.prix) })));
  const [remise, setRemise] = useState({ sorte: c.remise.sorte, valeur: c.remise.valeur === 0 ? "" : c.remise.sorte === "euros" ? enSaisie(c.remise.valeur) : String(c.remise.valeur) });
  const [textes, setTextes] = useState({
    titre: c.titre, acompte: String(c.acompte), jours: String(c.jours), delai: c.delai, realiseLe: c.realiseLe, commande: c.commande, notes: c.notes,
  });
  const texte = (nom: keyof typeof textes) => ({ id: nom, value: textes[nom], onChange: (e: { target: { value: string } }) => setTextes({ ...textes, [nom]: e.target.value }) });

  const ajouter = (l: Omit<LigneEcrite, "cle">) => setLignes((avant) => [...avant, { ...l, cle: ++cle.current }]);
  const changer = (k: number, quoi: Partial<LigneEcrite>) => setLignes((avant) => avant.map((l) => (l.cle === k ? { ...l, ...quoi } : l)));
  const cocher = (p: Prestation, oui: boolean) =>
    oui ? ajouter({ nom: p.nom, detail: p.detail ?? "", quantite: "1", prix: enSaisie(Math.round(p.prix * 100)) }) : setLignes((avant) => avant.filter((l) => l.nom !== p.nom));

  const lues = lignes.map((l) => ({ nom: l.nom.trim(), detail: l.detail.trim(), quantite: decimal(l.quantite), prix: centimes(l.prix) ?? NaN }));
  const valeurRemise = remise.valeur.trim() === "" ? 0 : remise.sorte === "euros" ? (centimes(remise.valeur) ?? NaN) : /^\d{1,3}$/.test(remise.valeur.trim()) ? Number(remise.valeur) : NaN;
  const saisie: Saisie = { ...textes, lignes: lues, remise: { sorte: remise.sorte, valeur: valeurRemise }, acompte: Number(textes.acompte), jours: Number(textes.jours) };
  // Une case en cours de frappe ne doit pas faire disparaître le total.
  const t = totaux({
    lignes: lues.filter((l) => l.quantite > 0 && l.prix >= 0),
    remise: { ...saisie.remise, valeur: valeurRemise || 0 },
    acompte: saisie.acompte || 0,
    deductions: c.deductions,
  });
  const groupes = (Object.keys(GROUPES) as Groupe[]).map((g) => ({ g, liste: prestations.filter((p) => p.groupe === g) })).filter(({ liste }) => liste.length > 0);

  return (
    <form action={envoyer} noValidate className="editeur">
      <input type="hidden" name="id" value={d.id} />
      <input type="hidden" name="contenu" value={JSON.stringify(saisie)} />
      <Champ label={EDITEUR.nom} placeholder={EDITEUR.nomAide} maxLength={160} {...texte("titre")} />

      {d.part === "tout" && (
        <fieldset className="cocher">
          <legend>{EDITEUR.cocher}</legend>
          {groupes.map(({ g, liste }) => (
            <div key={g}>
              <h3>{GROUPES[g]}</h3>
              <div className="cases">
                {liste.map((p) => (
                  <label key={p.nom}>
                    <input type="checkbox" checked={lignes.some((l) => l.nom === p.nom)} onChange={(e) => cocher(p, e.target.checked)} />
                    <span>{p.nom}</span>
                    <span className="text-brume tabular-nums">{euros(Math.round(p.prix * 100), false)}</span>
                  </label>
                ))}
              </div>
            </div>
          ))}
        </fieldset>
      )}

      <section aria-labelledby="lignes" className="bloc">
        <h2 id="lignes">{EDITEUR.lignes}</h2>
        {lignes.length === 0 && <p className="text-brume">{EDITEUR.lignesVides}</p>}
        <ol className="lignes-document">
          {lignes.map((l, i) => (
            <li key={l.cle}>
              <Champ id={`nom-${l.cle}`} label={EDITEUR.ligne} value={l.nom} maxLength={160} faux={etat.erreur !== undefined && !lues[i]!.nom} onChange={(e) => changer(l.cle, { nom: e.target.value })} />
              <Champ id={`quantite-${l.cle}`} label={EDITEUR.quantite} value={l.quantite} inputMode="decimal" faux={!(lues[i]!.quantite > 0)} onChange={(e) => changer(l.cle, { quantite: e.target.value })} />
              <Champ id={`prix-${l.cle}`} label={`${EDITEUR.prix} (€)`} value={l.prix} inputMode="decimal" faux={l.prix !== "" && Number.isNaN(lues[i]!.prix)} onChange={(e) => changer(l.cle, { prix: e.target.value })} />
              <button type="button" className="retirer" aria-label={`${EDITEUR.retirer} : ${l.nom || EDITEUR.ligne}`} onClick={() => setLignes(lignes.filter((x) => x.cle !== l.cle))}>
                <Icone nom="supprimer" />
              </button>
              <div className="champ detail">
                <label htmlFor={`detail-${l.cle}`}>{EDITEUR.detail}</label>
                <textarea id={`detail-${l.cle}`} rows={2} maxLength={600} value={l.detail} onChange={(e) => changer(l.cle, { detail: e.target.value })} />
              </div>
            </li>
          ))}
        </ol>
        <button type="button" className="bouton-verre justify-self-end" onClick={() => ajouter({ nom: "", detail: "", quantite: "1", prix: "" })}>
          <Icone nom="ajouter" />
          {EDITEUR.ajouter}
        </button>
      </section>

      <div className="formulaire-fiche">
        <div className="grid grid-cols-[1fr_7rem] gap-3">
          <Champ id="remise" label={EDITEUR.remise} value={remise.valeur} inputMode="decimal" placeholder="0" faux={Number.isNaN(valeurRemise)} onChange={(e) => setRemise({ ...remise, valeur: e.target.value })} />
          <div className="champ self-end">
            <select aria-label={EDITEUR.remiseSorte} value={remise.sorte} onChange={(e) => setRemise({ ...remise, sorte: e.target.value as Remise["sorte"] })}>
              <option value="euros">€</option>
              <option value="pourcent">%</option>
            </select>
          </div>
        </div>
        {d.sorte === "devis" ? (
          <>
            <Champ label={EDITEUR.acompte} inputMode="numeric" {...texte("acompte")} />
            <Champ label={EDITEUR.delai} placeholder={EDITEUR.delaiAide} maxLength={300} {...texte("delai")} />
            <Champ label={EDITEUR.validite} inputMode="numeric" {...texte("jours")} />
          </>
        ) : (
          <>
            <Champ label={d.part === "acompte" ? EDITEUR.acompteLe : EDITEUR.realiseLe} type="date" {...texte("realiseLe")} />
            <Champ label={EDITEUR.paiement} inputMode="numeric" {...texte("jours")} />
          </>
        )}
        <Champ label={EDITEUR.commande} maxLength={60} {...texte("commande")} />
        <div className="champ pleine-largeur">
          <label htmlFor="notes">{EDITEUR.notes}</label>
          <textarea rows={3} maxLength={2000} {...texte("notes")} />
        </div>
      </div>

      {etat.erreur && <p role="alert" className="alerte">{etat.erreur}</p>}
      <div className="pied-editeur">
        <p aria-live="polite">
          <span className="block text-brume">{EDITEUR.total}</span>
          <span className="text-2xl font-semibold tabular-nums">{euros(t.net, false)}</span>
        </p>
        <Link href={`/admin/documents/${d.id}`} className="bouton-verre" prefetch={false}>{EDITEUR.annuler}</Link>
        <BoutonEnvoi className="bouton-plein">{EDITEUR.enregistrer}</BoutonEnvoi>
      </div>
    </form>
  );
}
