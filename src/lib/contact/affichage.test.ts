import { expect, test } from "vitest";
import { adresseDepuis } from "@/cms/adresse";
import { delaiDeRappel, numeroLisible, quand } from "./affichage";

const midi = new Date("2026-12-23T11:00:00Z");

test("les dates se lisent à l'heure de Paris", () => {
  expect(quand(new Date("2026-12-23T08:05:00Z"), midi)).toBe("aujourd’hui à 9:05");
  expect(quand(new Date("2026-12-22T22:30:00Z"), midi)).toBe("hier à 23:30");
  expect(quand(new Date("2026-12-21T17:00:00Z"), midi)).toBe("lundi 21 décembre à 18:00");
});

test("le délai de 24 heures est annoncé, puis signalé", () => {
  expect(delaiDeRappel(new Date("2026-12-23T10:00:00Z"), midi)).toEqual({ retard: false, texte: "À rappeler avant demain à 11:00" });
  expect(delaiDeRappel(new Date("2026-12-22T10:00:00Z"), midi).retard).toBe(true);
});

test("un numéro français s'écrit par paires", () => {
  expect(numeroLisible("+33612345678")).toBe("06 12 34 56 78");
  expect(numeroLisible("+32470123456")).toBe("+32470123456");
});

test("le nom d'un projet donne son adresse", () => {
  expect(adresseDepuis("Coupe du Monde 2026 !")).toBe("coupe-du-monde-2026");
  expect(adresseDepuis("Site d’un élagueur")).toBe("site-d-un-elagueur");
});
