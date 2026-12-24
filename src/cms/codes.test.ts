import { describe, expect, it } from "vitest";
import { codeDuPas, empreinteCode, enBase32, nouveauSecret, nouveauxCodesDeSecours, pasDuCode } from "./codes";
import { reglesMotDePasse } from "./regles";

const NORME = enBase32(Buffer.from("12345678901234567890"));

describe("codes à six chiffres", () => {
  // Valeurs de la norme (RFC 6238, annexe B), ramenées à six chiffres.
  it.each([[59, "287082"], [1111111109, "081804"], [1111111111, "050471"], [1234567890, "005924"], [2000000000, "279037"], [20000000000, "353130"]])("à %i s : %s", (secondes, code) => {
    expect(codeDuPas(NORME, Math.floor(secondes / 30))).toBe(code);
    expect(pasDuCode(NORME, code, secondes * 1000)).toBe(Math.floor(secondes / 30));
  });
  it("accepte une période d'écart, pas deux", () => {
    expect(pasDuCode(NORME, "287082", 89_000)).toBe(1);
    expect(pasDuCode(NORME, "287082", 120_000)).toBeUndefined();
  });
  it("refuse ce qui n'est pas un code", () => {
    for (const faux of ["", "28708", "2870822", "28708a"]) expect(pasDuCode(NORME, faux, 59_000)).toBeUndefined();
  });
  it("tire des clés et des codes de secours différents, tolérants à la saisie", () => {
    expect(nouveauSecret()).toMatch(/^[A-Z2-7]{32}$/);
    const codes = nouveauxCodesDeSecours();
    expect(new Set(codes).size).toBe(8);
    for (const code of codes) expect(code).toMatch(/^[A-Z2-7]{5}-[A-Z2-7]{5}$/);
    expect(empreinteCode(codes[0]!.toLowerCase().replace("-", " "), "k")).toBe(empreinteCode(codes[0]!, "k"));
  });
});

describe("mot de passe", () => {
  it.each([["cabane-rouge-sur-la-digue", true], ["MotDePasse123!", false], ["aaaaaaaaaaaaaa", false], ["bertrand-bertrand", false], ["azerty123456", false]])("%s", (mot, bon) => {
    expect(reglesMotDePasse(mot, "bertrand@exemple.fr", "Bertrand").original).toBe(bon);
  });
  it("compte les caractères", () => {
    expect(reglesMotDePasse("onze-lettre").longueur).toBe(false);
    expect(reglesMotDePasse("douze-lettre").longueur).toBe(true);
  });
});
