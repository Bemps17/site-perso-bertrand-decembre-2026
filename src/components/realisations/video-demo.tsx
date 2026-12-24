"use client";

import { useEffect, useRef, useState } from "react";
import { Icone } from "@/components/ui/icone";
import type { Video } from "@/content/realisations";

type Props = Video & { lire: string; pause: string; className: string };

/** Vidéo muette en boucle. Elle part seule quand on la voit, sauf si le visiteur préfère moins d'animations. */
export function VideoDemo({ fichier, affiche, alt, lire, pause, className }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const arretee = useRef(false);
  const [joue, setJoue] = useState(false);

  useEffect(() => {
    const element = video.current!;
    arretee.current = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const vue = new IntersectionObserver(
      ([entree]) => {
        if (!entree?.isIntersecting) element.pause();
        else if (!arretee.current) element.play().catch(() => {});
      },
      { threshold: 0.5 },
    );
    vue.observe(element);
    return () => vue.disconnect();
  }, []);

  function basculer() {
    arretee.current = joue;
    if (joue) video.current?.pause();
    else video.current?.play().catch(() => {});
  }

  return (
    <div className="relative">
      <video
        ref={video}
        src={fichier}
        poster={affiche}
        aria-label={alt}
        width={540}
        height={1168}
        muted
        loop
        playsInline
        preload="none"
        onClick={basculer}
        onPlay={() => setJoue(true)}
        onPause={() => setJoue(false)}
        className={`${className} cursor-pointer`}
      />
      <button type="button" onClick={basculer} aria-label={joue ? pause : lire} className="bouton-verre absolute right-3 bottom-3 size-12 bg-ombre/80 p-0">
        <Icone nom={joue ? "pause" : "lire"} />
      </button>
    </div>
  );
}
