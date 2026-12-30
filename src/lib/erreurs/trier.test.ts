import { describe, expect, it } from "vitest";
import { sansGravite, trier } from "./trier";

describe("journal des erreurs", () => {
  it("ne garde rien du message, même répété dans la pile", () => {
    const erreur = Object.assign(new Error("Failed query: insert into rappels params: 06 12 34 56 78, jeanne@exemple.fr"), { cause: { code: "23505", detail: "Key (email)=(jeanne@exemple.fr)" } });
    const note = trier("demande", "/(site)/devis/page", erreur);
    expect(note).toMatchObject({ sorte: "demande", lieu: "/devis", code: "Error 23505" });
    expect(JSON.stringify(note)).not.toMatch(/jeanne|06 12|rappels|insert/);
    expect(note.trace).toContain("trier.test.ts");
  });
  it("refuse un nom ou un code qui contiendrait autre chose qu'un mot", () => {
    expect(trier("page", "/blog/[slug]", { name: "Jeanne Martin", code: "a@b.fr", stack: "Jeanne\n    at 06 12 34 56 78" })).toEqual({ sorte: "page", lieu: "/blog/[slug]", code: "Error", trace: "" });
  });
  it("supporte une erreur qui n'en est pas une", () => {
    for (const bizarre of [undefined, null, "Jeanne", 12]) expect(trier("page", "/page", bizarre)).toEqual({ sorte: "page", lieu: "/", code: "Error", trace: "" });
  });
  it("laisse de côté les visiteurs partis trop tôt", () => {
    expect(sansGravite({ name: "AbortError" })).toBe(true);
    expect(sansGravite(new Error("panne"))).toBe(false);
  });
});
