import { describe, expect, it } from "vitest";
import { VERSIONS } from "./versions";

const rang = (numero: string) => numero.split(".").map(Number).reduce((total, n) => total * 1000 + n, 0) * (numero.split(".").length === 2 ? 1000 : 1);

describe("journal des versions", () => {
  it("va de la plus récente à la plus ancienne, sans numéro en double", () => {
    VERSIONS.forEach((v, i) => {
      expect(v.numero).toMatch(/^\d+\.\d+(\.\d+)?$/);
      expect(new Date(v.date).toISOString().slice(0, 10)).toBe(v.date);
      const avant = VERSIONS[i + 1];
      if (!avant) return;
      expect(rang(v.numero), v.numero).toBeGreaterThan(rang(avant.numero));
      expect(v.date >= avant.date, v.numero).toBe(true);
    });
  });
  it("dit au moins une chose par version", () => {
    for (const v of VERSIONS) expect([...(v.site ?? []), ...(v.administration ?? []), ...(v.corrections ?? [])].length, v.numero).toBeGreaterThan(0);
  });
});
