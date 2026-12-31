import type { MetadataRoute } from "next";
import { appli } from "@/content/appli";
import { site } from "@/content/site";

/**
 * Le site installé comme une appli : plein écran, sans barre d'adresse ni barre d'état.
 * Là où le plein écran n'existe pas (iPhone, ordinateur), la barre d'adresse disparaît quand même.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: site.nom,
    short_name: appli.nomCourt,
    description: site.description,
    lang: "fr",
    start_url: "/",
    scope: "/",
    display: "fullscreen",
    background_color: "#07060d",
    theme_color: "#07060d",
    icons: [
      { src: "/appli/icone-192.png", sizes: "192x192", type: "image/png" },
      { src: "/appli/icone-512.png", sizes: "512x512", type: "image/png" },
      // Android la découpe en rond ou en carré : le caméléon tient dans la partie toujours visible.
      { src: "/appli/icone-pleine-512.png", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
  };
}
