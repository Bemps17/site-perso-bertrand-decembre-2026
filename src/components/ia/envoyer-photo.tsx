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
  const titre = useRef<HTMLHeadingElement>(null);
  const fini = etat === "recue" || etat === "perime";
  useEffect(() => {
    if (fini) titre.current?.focus();
  }, [fini]);

  async function envoyer(fichier: File) {
    setEtat("envoi");
    setErreur("");
    const photo = await reduire(fichier).catch(() => null);
    const statut = photo && (await fetch(`/espace/photo/${jeton}/envoyer`, { method: "POST", headers: { "Content-Type": "image/jpeg" }, body: photo }).then((r) => r.status, () => 0));
    if (statut === 201) return setEtat("recue");
    if (statut === 410) return setEtat("perime");
    setErreur(photo && statut !== 415 ? PHOTO.echec : PHOTO.illisible);
    setEtat("pret");
  }

  if (fini)
    return (
      <>
        <h1 ref={titre} tabIndex={-1} className="titre-section outline-none">{etat === "recue" ? PHOTO.recueTitre : PHOTO.perimeTitre}</h1>
        <p className="mt-5 text-xl text-pretty">{etat === "recue" ? PHOTO.recue : PHOTO.perime}</p>
      </>
    );
  return (
    <>
      <h1 className="titre-section">{PHOTO.titre}</h1>
      <p className="mt-5 text-xl text-pretty">{PHOTO.texte}</p>
      <div className="mt-8 flex justify-end">
        <label className={`bouton-plein cursor-pointer has-focus-visible:outline-2 has-focus-visible:outline-offset-4 ${etat === "envoi" ? "pointer-events-none opacity-60" : ""}`}>
          <Icone nom="photo" />
          {etat === "envoi" ? PHOTO.envoi : PHOTO.choisir}
          <input
            type="file"
            accept="image/*"
            className="sr-only"
            disabled={etat === "envoi"}
            onChange={(e) => {
              const fichier = e.target.files?.[0];
              e.target.value = "";
              if (fichier) void envoyer(fichier);
            }}
          />
        </label>
      </div>
      <p role="alert" className="mt-5 text-lg">{erreur}</p>
    </>
  );
}
