import { afterEach, expect, test, vi } from "vitest";
import { adresseDepuis } from "./adresse";
import { adresseImage, vignetteAdmin } from "./stockage";

afterEach(() => vi.unstubAllEnvs());

test("une photo envoyée depuis l'administration garde son dossier dans son adresse", () => {
  vi.stubEnv("S3_ADRESSE", "https://stockage.exemple");
  expect(adresseImage("Adn.webp", "40b1-815c")).toBe("https://stockage.exemple/images/40b1-815c/Adn.webp");
  expect(adresseImage("été.webp", "")).toBe("https://stockage.exemple/images/%C3%A9t%C3%A9.webp");
  const doc = { filename: "Adn.webp", _objectKey: "40b1-815c", sizes: { vignette: { filename: "Adn-480x320.webp" } } };
  expect(vignetteAdmin({ doc })).toBe("https://stockage.exemple/images/40b1-815c/Adn-480x320.webp");
});

test("sans stockage, la vignette vient du site", () => {
  vi.stubEnv("S3_ADRESSE", "");
  expect(vignetteAdmin({ doc: { filename: "a.webp" } })).toBe("/api/images/file/a.webp");
});

test("une adresse longue se coupe entre deux mots", () => {
  expect(adresseDepuis("Comment l'intelligence artificielle aide à comprendre le génome humain")).toBe("comment-l-intelligence-artificielle-aide-a-comprendre-le");
});
