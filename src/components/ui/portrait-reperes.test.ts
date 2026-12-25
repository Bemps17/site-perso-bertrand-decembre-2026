import { describe, expect, it } from "vitest";
import { correspondance, REEL, REPERES } from "./portrait-reperes";

describe("la déformation du portrait", () => {
  const vers = correspondance();

  it("amène chaque repère à sa place, à quelques pixels près", () => {
    for (const [x, y, a, b] of REPERES) {
      const [u, v] = vers(x, y);
      expect(Math.hypot(u - a, v - b), `${x}, ${y}`).toBeLessThan(9);
    }
  });

  it("ne replie jamais le visage", () => {
    for (let y = 70; y < 1000; y += 20)
      for (let x = 270; x < 840; x += 20) {
        if (((x - 530) / 262) ** 2 + ((y - 480) / 415) ** 2 > 1) continue; // Hors du visage, l'image est vide.
        const [a, b] = vers(x, y), [c, d] = vers(x + 1, y), [e, f] = vers(x, y + 1);
        const aire = ((c - a) * (f - b) - (d - b) * (e - a)) * REEL.echelle ** 2;
        expect(aire, `${x}, ${y}`).toBeGreaterThan(0);
      }
  });
});
