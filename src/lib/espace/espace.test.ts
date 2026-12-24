import { describe, expect, it, vi } from "vitest";
import { TAILLE_MAX, enPieceJointe, lireFichier, tailleLisible } from "./regles";
import { chiffrer, empreinte, nouveauJeton, verifier } from "./secrets";

vi.mock("server-only", () => ({}));

describe("fichiers déposés", () => {
  it("accepte les formats courants, quel que soit le nom", () => {
    expect(lireFichier("Logo définitif.PNG", 10)).toEqual({ ok: true, nom: "Logo définitif.png", type: "image/png" });
    expect(lireFichier("../../etc/a:b.pdf", 10)).toEqual({ ok: true, nom: ".. .. etc a b.pdf", type: "application/pdf" });
    expect(lireFichier(`${"a".repeat(300)}.pdf`, 10)).toMatchObject({ nom: `${"a".repeat(140)}.pdf` });
  });
  it.each(["page.html", "dessin.svg", "programme.exe", "script.js", "sans-extension", "facture.pdf.exe", "x.constructor", "x.toString"])("refuse %s", (nom) => {
    expect(lireFichier(nom, 10)).toEqual({ ok: false, raison: "type" });
  });
  it("refuse un fichier vide ou trop lourd", () => {
    expect(lireFichier("a.pdf", 0)).toEqual({ ok: false, raison: "vide" });
    expect(lireFichier("a.pdf", Number.NaN)).toEqual({ ok: false, raison: "vide" });
    expect(lireFichier("a.pdf", TAILLE_MAX)).toMatchObject({ ok: true });
    expect(lireFichier("a.pdf", TAILLE_MAX + 1)).toEqual({ ok: false, raison: "taille" });
  });
  it("garde le nom accentué au téléchargement, sans laisser passer de guillemet", () => {
    expect(enPieceJointe('été "1".pdf')).toBe(`attachment; filename="ete 1.pdf"; filename*=UTF-8''%C3%A9t%C3%A9%20%221%22.pdf`);
    expect(tailleLisible(1_240_000)).toBe("1,2\u00a0Mo");
    expect(tailleLisible(200)).toBe("1\u00a0Ko");
  });
});

describe("secrets", () => {
  it("vérifie un mot de passe sans jamais le garder", async () => {
    const garde = await chiffrer("cabane-rouge-sur-la-digue");
    expect(garde).not.toContain("cabane");
    expect(await chiffrer("cabane-rouge-sur-la-digue")).not.toBe(garde);
    expect(await verifier("cabane-rouge-sur-la-digue", garde)).toBe(true);
    expect(await verifier("cabane-rouge-sur-la-dune", garde)).toBe(false);
    expect(await verifier("", null)).toBe(false);
  });
  it("donne des jetons longs et uniques", () => {
    expect(nouveauJeton()).toMatch(/^[\w-]{43}$/);
    expect(nouveauJeton()).not.toBe(nouveauJeton());
    expect(empreinte("a")).toMatch(/^[\w-]{43}$/);
  });
});

describe("adresses signées", () => {
  it("fixe le type et la taille du fichier attendu, pour cinq minutes", async () => {
    vi.stubEnv("S3_ADRESSE", "https://stockage.exemple.fr");
    vi.stubEnv("S3_CLE", "essai");
    vi.stubEnv("S3_SECRET", "essai");
    const { adresseDEnvoi, telecharger } = await import("./depot");
    const cle = "00000000-0000-4000-8000-000000000000";
    const envoi = new URL(await adresseDEnvoi(cle, "application/pdf", 1234));
    expect(envoi.origin + envoi.pathname).toBe(`https://stockage.exemple.fr/clients/${cle}`);
    expect(envoi.searchParams.get("X-Amz-SignedHeaders")).toBe("content-length;content-type;host");
    expect(envoi.searchParams.get("X-Amz-Expires")).toBe("300");
    const reponse = await telecharger(cle, "page.pdf", "application/pdf");
    expect(reponse.status).toBe(302);
    expect(new URL(reponse.headers.get("Location")!).searchParams.get("response-content-disposition")).toMatch(/^attachment/);
    vi.unstubAllEnvs();
  });
});
