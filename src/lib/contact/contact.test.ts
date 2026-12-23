import { afterEach, describe, expect, it, vi } from "vitest";
import { envoyerCourriel } from "./courriel";
import { LIMITE_PAR_HEURE, traiterRappel, type Services } from "./rappel";
import { schemaRappel, type Rappel } from "./schema";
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

function services(remplacements: Partial<Services> = {}) {
  return {
    compterRecents: vi.fn(async () => 0),
    enregistrer: vi.fn(async () => "1"),
    noterCourriel: vi.fn(async () => {}),
    envoyer: vi.fn(async () => {}),
    signaler: vi.fn(),
    ...remplacements,
  } satisfies Services;
}
const panne = async () => {
  throw new Error("panne");
};

describe("demande de rappel", () => {
  it("est enregistrée avant l'e-mail", async () => {
    const s = services();
    expect(await traiterRappel(demande, "x", s)).toEqual({ ok: true, telephone: demande.telephone });
    expect(s.enregistrer).toHaveBeenCalledBefore(vi.mocked(s.envoyer));
    expect(s.noterCourriel).toHaveBeenCalledWith("1", "envoye");
  });

  it("est gardée si l'e-mail échoue", async () => {
    const s = services({ envoyer: panne });
    expect((await traiterRappel(demande, "x", s)).ok).toBe(true);
    expect(s.noterCourriel).toHaveBeenCalledWith("1", "echec");
  });

  it("part quand même par e-mail si la base est en panne", async () => {
    const s = services({ compterRecents: panne });
    expect((await traiterRappel(demande, "x", s)).ok).toBe(true);
    expect(s.envoyer).toHaveBeenCalledOnce();
  });

  it("dit la vérité si tout échoue", async () => {
    const s = services({ enregistrer: panne, envoyer: panne });
    expect(await traiterRappel(demande, "x", s)).toEqual({ ok: false, raison: "echec" });
  });

  it("s'arrête à la limite par adresse", async () => {
    const s = services({ compterRecents: async () => LIMITE_PAR_HEURE });
    expect(await traiterRappel(demande, "x", s)).toEqual({ ok: false, raison: "limite" });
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
    await envoyerCourriel(demande);
    const corps = JSON.parse(String(envoi.mock.calls[0]?.[1]?.body));
    expect(corps.to).toBe("test@example.com");
    expect(corps.text).toContain("+33600000000");
    expect(corps.text).toContain("Matin");

    vi.stubGlobal("fetch", async () => new Response("", { status: 500 }));
    await expect(envoyerCourriel(demande)).rejects.toThrow("Resend 500");
  });

  it("échoue clairement sans réglage", async () => {
    vi.stubEnv("RESEND_API_KEY", "");
    await expect(envoyerCourriel(demande)).rejects.toThrow("non configuré");
  });
});

it("WhatsApp n'a pas de lien sans numéro", () => {
  expect(lienWhatsapp("")).toBeUndefined();
  expect(lienWhatsapp("+33 6 00 00 00 00")).toMatch(/^https:\/\/wa\.me\/33600000000\?text=Bonjour%20/);
});
