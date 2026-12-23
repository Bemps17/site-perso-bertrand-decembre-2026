import { expect, test } from "vitest";
import { choisirNiveau, type Indices } from "./niveau";

const ordinateur: Indices = {
  mouvementReduit: false,
  economie: false,
  webgl2: true,
  tactile: false,
  memoireGo: 8,
};

test("un ordinateur reçoit la scène complète", () => {
  expect(choisirNiveau(ordinateur).niveau).toBe("complet");
  expect(choisirNiveau({ ...ordinateur, memoireGo: undefined }).niveau).toBe("complet");
});

test.each([{ tactile: true }, { memoireGo: 4 }])("version allégée : %o", (indice) => {
  expect(choisirNiveau({ ...ordinateur, ...indice }).niveau).toBe("allege");
});

test.each([{ mouvementReduit: true }, { economie: true }, { webgl2: false }])(
  "image fixe, même sur téléphone : %o",
  (indice) => {
    expect(choisirNiveau({ ...ordinateur, tactile: true, ...indice }).niveau).toBe("fixe");
  },
);
