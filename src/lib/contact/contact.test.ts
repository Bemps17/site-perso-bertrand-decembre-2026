import { precisionsDe } from "./precisions";
import { afterEach, describe, expect, it, vi } from "vitest";
import { courrielDevis, courrielRappel } from "./courriel";
import { LIMITE_PAR_HEURE, traiterDemande, type Services } from "./demande";
import { schemaDevis, schemaRappel, type Rappel } from "./schema";
import { lienWhatsapp } from "./whatsapp";

const demande: Rappel = { telephone: "+33600000000", creneau: "matin", emplacement: "hero" };

describe("numéro de téléphone", () => {
  it.each([
    ["06 00 00 00 00", "+33600000000"],
    ["06.00.00.00.00", "+33600000000"],
    ["+33 (0)6 00 00 00 00", "+33600000000"],
    ["0033 6 00 00 00 00", "+33600000000"],
    ["+32 470 00 00 00", "+32470000000"],
  ])("accepte %s", (saisie, attendu) => {
    expect(schemaRappel.parse({ telephone: saisie, emplacement: "hero" }).telephone).toBe(attendu);
  });

  it.each(["", "06 00 00", "600000000", "bonjour", "+33 6 00 00 00", "06 00 00 00 00 00"])("refuse « %s »", (saisie) => {
    expect(schemaRappel.safeParse({ telephone: saisie, emplacement: "hero" }).success).toBe(false);
  });
});

describe("demande de devis", () => {
  const base = { typeProjet: "site", besoin: " Un site pour ma boutique ", nom: "Camille", telephone: "", email: "" };

  it("accepte un téléphone ou un e-mail, et range la saisie", () => {
    expect(schemaDevis.parse({ ...base, telephone: "06 00 00 00 00" })).toMatchObject({
      besoin: "Un site pour ma boutique",
      telephone: "+33600000000",
      email: undefined,
    });
    expect(schemaDevis.safeParse({ ...base, email: "camille@example.com" }).success).toBe(true);
  });

  it.each([
    ["reponse", {}],
    ["telephone", { telephone: "06 00" }],
    ["email", { email: "camille@" }],
    ["nom", { nom: "  ", email: "camille@example.com" }],
    ["besoin", { besoin: "", email: "camille@example.com" }],
  ])("dit quel champ corriger : %s", (champ, manque) => {
    expect(schemaDevis.safeParse({ ...base, ...manque }).error?.issues[0]?.path[0]).toBe(champ);
  });
});

describe("réponses facultatives", () => {
  it("écarte ce qui ne concerne pas le projet choisi", () => {
    const tout = { taille: "une-page", fonctions: ["blog", "chantiers"], siteActuel: "exemple.fr", entreprise: "Gîte Modèle" } as const;
    const d = { ...tout, fonctions: [...tout.fonctions] };
    expect(precisionsDe({ ...d, typeProjet: "site" })).toEqual({ taille: "une-page", fonctions: ["blog"], entreprise: "Gîte Modèle" });
    expect(precisionsDe({ ...d, typeProjet: "refonte" })).toEqual({ fonctions: ["blog"], siteActuel: "exemple.fr", entreprise: "Gîte Modèle" });
    expect(precisionsDe({ ...d, typeProjet: "autre" })).toEqual({ entreprise: "Gîte Modèle" });
  });
  it("refuse une case inconnue", () => {
    expect(schemaDevis.safeParse({ typeProjet: "site", besoin: "x", nom: "x", email: "a@example.com", fonctions: ["inconnue"] }).success).toBe(false);
  });
});

function services(remplacements: Partial<Services<Rappel>> = {}) {
  return {
    compterRecents: vi.fn(async () => 0),
    enregistrer: vi.fn(async () => "1"),
    noterCourriel: vi.fn(async () => {}),
    envoyer: vi.fn(async () => {}),
    signaler: vi.fn(),
    ...remplacements,
  } satisfies Services<Rappel>;
}
const panne = async () => {
  throw new Error("panne");
};

describe("demande de rappel", () => {
  it("est enregistrée avant l'e-mail", async () => {
    const s = services();
    expect(await traiterDemande(demande, "x", s)).toEqual({ ok: true });
    expect(s.enregistrer).toHaveBeenCalledBefore(vi.mocked(s.envoyer));
    expect(s.noterCourriel).toHaveBeenCalledWith("1", "envoye");
  });

  it("est gardée si l'e-mail échoue", async () => {
    const s = services({ envoyer: panne });
    expect((await traiterDemande(demande, "x", s)).ok).toBe(true);
    expect(s.noterCourriel).toHaveBeenCalledWith("1", "echec");
  });

  it("part quand même par e-mail si la base est en panne", async () => {
    const s = services({ compterRecents: panne });
    expect((await traiterDemande(demande, "x", s)).ok).toBe(true);
    expect(s.envoyer).toHaveBeenCalledOnce();
  });

  it("dit la vérité si tout échoue", async () => {
    const s = services({ enregistrer: panne, envoyer: panne });
    expect(await traiterDemande(demande, "x", s)).toEqual({ ok: false, raison: "echec" });
  });

  it("s'arrête à la limite par adresse", async () => {
    const s = services({ compterRecents: async () => LIMITE_PAR_HEURE });
    expect(await traiterDemande(demande, "x", s)).toEqual({ ok: false, raison: "limite" });
    expect(s.enregistrer).not.toHaveBeenCalled();
    expect(s.envoyer).not.toHaveBeenCalled();
  });
});

describe("e-mail", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
    vi.unstubAllGlobals();
  });

  it("contient le numéro et le moment, et refuse une réponse en erreur", async () => {
    vi.stubEnv("RESEND_API_KEY", "cle-de-test");
    vi.stubEnv("DEMANDES_EMAIL", "test@example.com");
    const envoi = vi.fn<typeof fetch>(async () => new Response("{}"));
    vi.stubGlobal("fetch", envoi);
    await courrielRappel(demande);
    const corps = JSON.parse(String(envoi.mock.calls[0]?.[1]?.body));
    expect(corps.to).toBe("test@example.com");
    expect(corps.text).toContain("+33600000000");
    expect(corps.text).toContain("Matin");

    vi.stubGlobal("fetch", async () => new Response("", { status: 500 }));
    await expect(courrielRappel(demande)).rejects.toThrow("Resend 500");
  });

  it("reprend toute la demande de devis", async () => {
    vi.stubEnv("RESEND_API_KEY", "cle-de-test");
    vi.stubEnv("DEMANDES_EMAIL", "test@example.com");
    const envoi = vi.fn<typeof fetch>(async () => new Response("{}"));
    vi.stubGlobal("fetch", envoi);
    await courrielDevis({ typeProjet: "refonte", besoin: "Un site plus clair", nom: "Camille", email: "camille@example.com" });
    const { text } = JSON.parse(String(envoi.mock.calls[0]?.[1]?.body));
    for (const attendu of ["Camille", "camille@example.com", "Refaire mon site", "Un site plus clair"]) expect(text).toContain(attendu);
  });

  it("échoue clairement sans réglage", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(courrielRappel(demande)).rejects.toThrow("non configuré");
  });
});

it("WhatsApp n'a pas de lien sans numéro", () => {
  expect(lienWhatsapp("")).toBeUndefined();
  expect(lienWhatsapp("+33 6 00 00 00 00")).toMatch(/^https:\/\/wa\.me\/33600000000\?text=Bonjour%20/);
});
