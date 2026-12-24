"use client";

import { useEffect, useRef, useState } from "react";
import type { Mode } from "./ciel";
import { peau } from "./shaders";
import { creerDessin } from "./webgl";

/** Le titre reste du vrai texte. Une peau vivante vient se poser dessus, découpée par ses lettres. */
export function TitrePeau({ lignes, mode }: { lignes: readonly string[]; mode: Mode }) {
  const bloc = useRef<HTMLSpanElement>(null);
  const toile = useRef<HTMLCanvasElement>(null);
  const [posee, setPosee] = useState(false);

  useEffect(() => {
    const b = bloc.current!, t = toile.current!;
    const calme = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const texte = document.createElement("canvas");
    const encre = texte.getContext("2d")!;
    // Sans réglage de largeur des lettres, le dessin ne tomberait pas juste : le texte garde sa couleur unie.
    if (!("fontStretch" in encre)) return;
    const dessin = creerDessin(t, peau, { alpha: true, premultipliedAlpha: true });
    if (!dessin) return;
    const { gl, place, tracer } = dessin;
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
    for (const [cle, valeur] of [
      [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE],
      [gl.TEXTURE_MIN_FILTER, gl.LINEAR],
      [gl.TEXTURE_MAG_FILTER, gl.LINEAR],
    ] as const) gl.texParameteri(gl.TEXTURE_2D, cle, valeur);

    const doigt = { x: -999, y: -999 };
    let image = 0, visible = true, depart = 0;

    function decouper() {
      const cadre = t.getBoundingClientRect();
      const echelle = Math.min(devicePixelRatio, 2);
      t.width = texte.width = Math.round(cadre.width * echelle);
      t.height = texte.height = Math.round(cadre.height * echelle);
      encre.scale(echelle, echelle);
      encre.fillStyle = "#fff";
      for (const ligne of b.querySelectorAll<HTMLElement>("[data-ligne]")) {
        const style = getComputedStyle(ligne);
        encre.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
        encre.fontStretch = "expanded";
        encre.letterSpacing = style.letterSpacing;
        const mesure = encre.measureText(ligne.textContent!.trim());
        const r = ligne.getBoundingClientRect();
        const boite = mesure.fontBoundingBoxAscent + mesure.fontBoundingBoxDescent;
        encre.fillText(ligne.textContent!.trim(), r.left - cadre.left, r.top - cadre.top + (r.height - boite) / 2 + mesure.fontBoundingBoxAscent);
      }
      gl.viewport(0, 0, t.width, t.height);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, texte);
      gl.uniform2f(place("uTaille"), t.width, t.height);
      gl.uniform1f(place("uEcaille"), Math.max(5, cadre.width / 62) * echelle);
      gl.uniform1f(place("uClair"), mode === "clair" ? 1 : 0);
    }
    function dessiner(maintenant: number) {
      if (!calme) image = requestAnimationFrame(dessiner);
      if (!visible || document.querySelector("dialog[open]")) return;
      depart ||= maintenant;
      const cadre = t.getBoundingClientRect();
      const e = t.width / cadre.width;
      gl.uniform1f(place("uTemps"), (maintenant - depart) / 1000 + 4);
      gl.uniform2f(place("uDoigt"), (doigt.x - cadre.left) * e, (doigt.y - cadre.top) * e);
      tracer();
    }
    const suivre = (e: PointerEvent) => Object.assign(doigt, { x: e.clientX, y: e.clientY });
    const voir = new IntersectionObserver(([e]) => void (visible = e!.isIntersecting));
    const mesurer = new ResizeObserver(() => {
      decouper();
      if (calme) dessiner(performance.now());
    });
    document.fonts.ready.then(() => {
      mesurer.observe(b);
      voir.observe(b);
      image = requestAnimationFrame((m) => {
        dessiner(m);
        setPosee(true);
      });
    });
    addEventListener("pointermove", suivre, { passive: true });
    addEventListener("pointerdown", suivre, { passive: true });
    return () => {
      cancelAnimationFrame(image);
      mesurer.disconnect();
      voir.disconnect();
      removeEventListener("pointermove", suivre);
      removeEventListener("pointerdown", suivre);
      gl.getExtension("WEBGL_lose_context")?.loseContext();
    };
  }, [mode]);

  return (
    <span ref={bloc} className="p-peau" data-posee={posee}>
      {lignes.map((l) => (
        <span key={l} data-ligne>
          {l}{" "}
        </span>
      ))}
      <canvas key={mode} ref={toile} aria-hidden="true" />
    </span>
  );
}
