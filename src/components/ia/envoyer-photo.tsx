"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/icone";
import { PHOTO } from "@/content/ia";

const COTE_MAX = 2400;

/** Réduit la photo sur le téléphone. Au passage, le lieu et la date cachés dans le fichier disparaissent. */
async function reduire(fichier: File): Promise<Blob> {
  const image = await createImageBitmap(fichier);
  const echelle = Math.min(1, COTE_MAX / Math.max(image.width, image.height));
  const toile = document.createElement("canvas");
  toile.width = Math.round(image.width * echelle);
  toile.height = Math.round(image.height * echelle);
  const dessin = toile.getContext("2d")!;
  // Un fond transparent deviendrait noir en JPEG.
  dessin.fillStyle = "#fff";
  dessin.fillRect(0, 0, toile.width, toile.height);
  dessin.drawImage(image, 0, 0, toile.width, toile.height);
  image.close();
  return new Promise((ok, rate) => toile.toBlob((b) => (b ? ok(b) : rate(new Error("Photo illisible"))), "image/jpeg", 0.86));
}

export function EnvoyerPhoto({ jeton }: { jeton: string }) {
  const [etat, setEtat] = useState<"pret" | "envoi" | "recue" | "perime">("pret");
  const [erreur, setErreur] = useState("");
  const [rang, setRang] = useState("");
  const [recues, setRecues] = useState(0);
  const titre = useRef<HTMLHeadingElement>(null);
  const fini = etat === "recue" || etat === "perime";
  useEffect(() => {
    if (fini) titre.current?.focus();
  }, [fini]);

  /** L'une après l'autre : une photo refusée n'arrête pas les suivantes. */
  async function envoyer(fichiers: File[]) {
    const choisies = fichiers.slice(0, PHOTO.max);
    setEtat("envoi");
    setErreur("");
    let envoyees = 0;
    let probleme = "";
    for (const [i, fichier] of choisies.entries()) {
      if (choisies.length > 1) setRang(` ${i + 1} / ${choisies.length}`);
      const statut = await envoyerUne(fichier);
      if (statut === 201) envoyees++;
      else if (statut === 410) break;
      else probleme = statut === 415 ? PHOTO.illisible : PHOTO.echec;
    }
    setRang("");
    setRecues(envoyees);
    setErreur(probleme);
    setEtat(envoyees ? "recue" : probleme ? "pret" : "perime");
  }

  async function envoyerUne(fichier: File): Promise<number> {
    const photo = await reduire(fichier).catch(() => null);
    if (!photo) return 415;
    return fetch(`/espace/photo/${jeton}/envoyer`, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: photo }).then((r) => r.status, () => 0);
  }

  if (fini)
    return (
      <>
        <h1 ref={titre} tabIndex={-1} className="titre-section outline-none">{etat === "recue" ? PHOTO.recueTitre(recues) : PHOTO.perimeTitre}</h1>
        <p className="mt-5 text-xl text-pretty">{etat === "recue" ? PHOTO.recue : PHOTO.perime}</p>
        {erreur && <p role="alert" className="mt-5 text-lg text-halo">{erreur}</p>}
      </>
    );
  return (
    <>
      <h1 className="titre-section">{PHOTO.titre}</h1>
      <p className="mt-5 text-xl text-pretty">{PHOTO.texte}</p>
      <div className="mt-8 flex justify-end">
        <label className={`bouton-plein cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-4 ${etat === "envoi" ? "pointer-events-none opacity-60" : ""}`}>
          <Icone nom="photo" />
          {etat === "envoi" ? `${PHOTO.envoi}${rang}` : PHOTO.choisir}
          <input
            type="file"
            accept="image/*"
            multiple
            className="sr-only"
            disabled={etat === "envoi"}
            onChange={(e) => {
              const fichiers = [...(e.target.files ?? [])];
              e.target.value = "";
              if (fichiers.length) void envoyer(fichiers);
            }}
          />
        </label>
      </div>
      <p role="status" className="sr-only">
        {etat === "envoi" && `${PHOTO.envoi}${rang}`}
      </p>
      <p role="alert" className="mt-5 text-lg">{erreur}</p>
    </>
  );
}
