import { describe, expect, it } from "vitest";
import { nettoyer } from "./confidentialite";

describe("rien de personnel ne part vers la mesure", () => {
  it.each([
    "06 00 00 00 00",
    "0600000000",
    "06.00.00.00.00",
    "+33 6 00 00 00 00",
    "+33600000000",
    "0033600000000",
    "prenom.nom@exemple.fr",
  ])("retire %s", (secret) => {
    expect(nettoyer(secret)).toBe("[retiré]");
    expect(nettoyer({ a: [{ b: `avant ${secret} après` }] })).toEqual({ a: [{ b: "avant [retiré] après" }] });
  });

  it("nettoie aussi les adresses web", () => {
    expect(nettoyer("https://exemple.fr/?tel=0600000000&mail=a%40exemple.fr&utm_source=carte")).toBe(
      "https://exemple.fr/?tel=[retiré]&mail=[retiré]&utm_source=carte",
    );
    expect(nettoyer("https://exemple.fr/?tel=%2B33600000000")).toBe("https://exemple.fr/?tel=[retiré]");
  });

  it("cache les liens d'invitation de l'espace client", () => {
    expect(nettoyer("https://exemple.fr/espace/invitation/Ab_c-12?x=1")).toBe("https://exemple.fr/espace");
  });

  it("laisse passer le reste", () => {
    const evenement = {
      emplacement: "barre_mobile",
      creneau_choisi: true,
      id: "01a198df-9259-0000-179d-d7c93690a767",
      version: "1.467.10",
      largeur: 1440,
      horodatage: "2026-12-23T22:30:00.000Z",
      navigateur: "Mozilla/5.0 (Linux; Android 10; K) Chrome/143.0.0.0",
      date: new Date(0),
    };
    expect(nettoyer(evenement)).toEqual(evenement);
  });
});
