import { createHash, randomBytes } from "node:crypto";
import { expect, test, type Browser, type Page } from "@playwright/test";
import { Pool } from "pg";

test.skip(!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET, "base ou clé absente : espace client non testé");

const base = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, allowExitOnIdle: true });
const motDePasse = "bateau-vert-sous-la-pluie";
const emetteur = { nom: "Essai SARL", siret: "", enCours: true, adresse: "1 rue de l’Exemple", codePostal: "17000", ville: "La Rochelle", email: "contact@exemple.fr", telephone: "", iban: "FR7612345678901234567890123", bic: "EXEMFRPP", autresMentions: "" };

type Client = { id: number; nom: string; email: string; jeton: string };

async function creer(nom: string): Promise<Client> {
  const jeton = randomBytes(32).toString("base64url");
  const unique = randomBytes(5).toString("hex");
  const email = `${unique}@exemple.fr`;
  const { rows } = await base.query("insert into cms.clients (nom, email, etape, origine, dernier_echange) values ($1, $2, 'devis', 'saisie', now()) returning id", [`${nom} ${unique}`, email]);
  await base.query("insert into espace.acces (client_id, invitation, invitation_fin) values ($1, $2, now() + interval '7 days')", [rows[0].id, createHash("sha256").update(jeton).digest("base64url")]);
  return { id: rows[0].id, nom: `${nom} ${unique}`, email, jeton };
}

async function faireDocument(client: Client, sorte: "devis" | "facture", plus: { brouillon?: boolean; expire?: boolean } = {}): Promise<{ id: number; numero: string }> {
  const numero = `${sorte === "devis" ? "D" : "F"}-2099-${randomBytes(5).toString("hex")}`;
  const contenu = { titre: "Site d’essai", lignes: [{ nom: "Site de 4 pages", detail: "", quantite: 1, prix: 120_000 }], remise: { sorte: "euros", valeur: 0 }, acompte: 30, jours: 30, delai: "", realiseLe: "2026-12-24", commande: "", notes: "", deductions: [] };
  const fige = { emetteur, destinataire: { nom: client.nom, interlocuteur: "", adresse: "", codePostal: "", ville: "", siret: "", email: client.email }, mentions: ["TVA non applicable, art. 293 B du CGI."], reference: null };
  const { rows } = plus.brouillon
    ? await base.query("insert into cms.documents (client_id, sorte, part, contenu) values ($1, $2, 'tout', $3) returning id", [client.id, sorte, contenu])
    : await base.query(
        "insert into cms.documents (client_id, sorte, part, contenu, etat, numero, fige, net, empreinte, emis_le, limite_le) values ($1, $2, 'tout', $3, 'emis', $4, $5, 120000, 'essai', now(), now() + $6::interval) returning id",
        [client.id, sorte, contenu, numero, fige, plus.expire ? "-3 days" : "30 days"],
      );
  return { id: rows[0].id, numero };
}

async function ouvrir(page: Page, client: Client) {
  await page.goto(`/espace/invitation/${client.jeton}`);
  await page.getByLabel("Mot de passe", { exact: true }).fill(motDePasse);
  await page.getByRole("button", { name: "Ouvrir mon espace" }).click();
  await expect(page).toHaveURL(/\/espace$/);
}

const nouvellePage = async (browser: Browser) => (await browser.newContext()).newPage();
const image = { name: "Logo d’essai.png", mimeType: "image/png", buffer: Buffer.from("contenu secret du logo") };

test("sans compte, rien ne s'ouvre", async ({ page, request }) => {
  for (const adresse of ["/espace", "/espace/document/1"]) {
    await page.goto(adresse);
    await expect(page, adresse).toHaveURL(/\/espace\/connexion$/);
  }
  for (const adresse of ["/espace/fichier/1", "/espace/pdf/1"]) expect((await request.get(adresse)).status(), adresse).toBe(401);
  expect((await request.put("/espace/depot/00000000-0000-4000-8000-000000000000", { data: "x" })).status()).toBe(404);
  const reponse = await request.get("/espace/connexion");
  expect(reponse.headers()["x-robots-tag"]).toContain("noindex");
  expect(reponse.headers()["referrer-policy"]).toBe("same-origin");
  await page.goto("/espace/invitation/un-faux-lien");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ce lien ne marche plus");
});

test("l'invitation ne sert qu'une fois, et les essais sont comptés", async ({ page, browser }) => {
  const client = await creer("Invité");
  await page.goto(`/espace/invitation/${client.jeton}`);
  await expect(page.getByLabel("E-mail")).toHaveValue(client.email);
  // Trop court : refusé par le serveur, et le lien reste bon.
  await page.getByLabel("Mot de passe", { exact: true }).fill("court");
  await page.getByRole("button", { name: "Ouvrir mon espace" }).click();
  await expect(page.locator("#erreur")).toHaveText("Il faut 12 caractères au moins.");
  await ouvrir(page, client);
  await page.goto(`/espace/invitation/${client.jeton}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ce lien ne marche plus");
  const { rows } = await base.query("select mot_de_passe, invitation from espace.acces where client_id = $1", [client.id]);
  expect(rows[0].mot_de_passe).not.toContain(motDePasse);
  expect(rows[0].invitation).toBeNull();

  await page.goto("/espace");
  await page.getByRole("button", { name: "Se déconnecter" }).click();
  await expect(page).toHaveURL(/connexion$/);
  const autre = await nouvellePage(browser);
  const essayer = async (secret: string) => {
    await autre.goto("/espace/connexion");
    await autre.getByLabel("E-mail").fill(client.email.toUpperCase());
    await autre.getByLabel("Mot de passe", { exact: true }).fill(secret);
    await autre.getByRole("button", { name: "Se connecter" }).click();
  };
  await essayer("un-mauvais-mot-de-passe");
  await expect(autre.locator("#erreur")).toHaveText("L’e-mail ou le mot de passe ne correspond pas.");
  await essayer(motDePasse);
  await expect(autre).toHaveURL(/\/espace$/);
  await base.query("insert into espace.essais (cle) select $1 from generate_series(1, 5)", [createHash("sha256").update(`compte ${client.email}`).digest("base64url")]);
  await autre.context().clearCookies();
  await essayer(motDePasse);
  await expect(autre.locator("#erreur")).toHaveText("Trop d’essais. Réessayez dans 15 minutes.");
  await autre.context().close();
});

test("un client ne voit que ses affaires", async ({ page, browser }) => {
  const [a, b] = [await creer("Alice"), await creer("Basile")];
  const [devisB, factureB, brouillonA] = [await faireDocument(b, "devis"), await faireDocument(b, "facture"), await faireDocument(a, "devis", { brouillon: true })];
  await base.query("insert into cms.messages (client_id, du_client, texte) values ($1, false, 'Pour Basile seulement')", [b.id]);
  await ouvrir(page, a);
  const chezB = await nouvellePage(browser);
  await ouvrir(chezB, b);

  // Basile dépose un fichier : lui seul peut le reprendre.
  await chezB.getByLabel("Ajouter des fichiers").setInputFiles(image);
  await expect(chezB.getByRole("link", { name: "Télécharger Logo d’essai.png" })).toBeVisible();
  const fichier = (await base.query("select id from cms.fichiers where client_id = $1", [b.id])).rows[0].id;
  const recu = await chezB.request.get(`/espace/fichier/${fichier}`);
  expect(await recu.text()).toBe("contenu secret du logo");
  expect(recu.headers()["content-disposition"]).toMatch(/^attachment/);
  await expect(chezB.getByText("Pour Basile seulement")).toBeVisible();

  // Alice, connectée elle aussi, n'atteint rien de tout cela.
  await expect(page.getByText("Vos devis et vos factures arriveront ici.")).toBeVisible();
  expect(await page.content()).not.toContain("Basile");
  expect((await page.request.get(`/espace/fichier/${fichier}`)).status()).toBe(404);
  for (const d of [devisB, factureB, brouillonA]) {
    expect((await page.request.get(`/espace/pdf/${d.id}`)).status()).toBe(404);
    expect((await page.request.get(`/espace/document/${d.id}`)).status()).toBe(404);
  }
  // Ni l'administration : ce sont deux connexions séparées.
  expect((await page.request.get(`/fichier-client/${fichier}`)).status()).toBe(401);
  expect((await page.request.get("/api/clients")).status()).toBe(403);

  // Même en rejouant la demande de Basile avec son numéro de devis, Alice ne signe pas à sa place.
  await chezB.goto(`/espace/document/${devisB.id}`);
  await chezB.getByLabel("Votre prénom et votre nom").fill("Alice Intruse");
  await chezB.getByRole("checkbox").check();
  await chezB.context().clearCookies();
  await chezB.context().addCookies(await page.context().cookies());
  await chezB.getByRole("button", { name: "Signer le devis" }).click();
  await expect(chezB.locator("#erreur")).toHaveText(/ne peut plus être signé/);
  expect((await base.query("select etat from cms.documents where id = $1", [devisB.id])).rows[0].etat).toBe("emis");
  await chezB.context().close();
});

test("messages, fichiers, devis signé et RIB à copier", async ({ page, context }, { project }) => {
  await context.grantPermissions(["clipboard-read", "clipboard-write"]);
  const client = await creer("Camille Modèle");
  const [devis, expire, facture] = [await faireDocument(client, "devis"), await faireDocument(client, "devis", { expire: true }), await faireDocument(client, "facture")];
  await ouvrir(page, client);

  await page.getByLabel("Votre message").fill("Bonjour,\nvoici mon logo.");
  await page.getByRole("button", { name: "Envoyer", exact: true }).click();
  await expect(page.locator(".bulle")).toHaveText("Bonjour,\nvoici mon logo.");
  await expect(page.getByLabel("Votre message")).toHaveValue("");
  await expect(page.getByRole("button", { name: "Envoyer", exact: true })).toBeFocused();
  await expect(page.getByText("Message envoyé.")).toBeAttached();
  await page.getByLabel("Ajouter des fichiers").setInputFiles([image, { name: "page.html", mimeType: "text/html", buffer: Buffer.from("<b>") }]);
  await expect(page.getByRole("link", { name: /Télécharger Logo/ })).toBeVisible();
  await expect(page.getByText("page.html : ce format n’est pas accepté.")).toBeVisible();
  await expect(page.getByLabel("Ajouter des fichiers")).toBeFocused();
  if (process.env.CAPTURE_CLIENT) await page.screenshot({ path: `${process.env.CAPTURE_CLIENT}-${project.name}.png`, fullPage: true });
  await page.getByRole("button", { name: /Retirer Logo/ }).click();
  await page.getByRole("button", { name: "Non", exact: true }).click();
  await expect(page.getByRole("button", { name: /Retirer Logo/ })).toBeFocused();
  await page.getByRole("button", { name: /Retirer Logo/ }).click();
  await page.getByRole("button", { name: "Oui, retirer" }).click();
  await expect(page.getByText(/^Logo d’essai.png est retiré/)).toBeAttached();
  await expect(page.getByRole("link", { name: /Télécharger Logo/ })).toHaveCount(0);

  await page.goto(`/espace/document/${expire.id}`);
  await expect(page.getByText(/Ce devis a expiré/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Signer le devis" })).toHaveCount(0);

  await page.goto(`/espace/document/${devis.id}`);
  const signer = page.getByRole("button", { name: "Signer le devis" });
  await page.getByLabel("Votre prénom et votre nom").fill("Camille");
  await signer.click();
  await expect(page.locator("#erreur")).toHaveText("Écrivez votre prénom et votre nom.");
  await page.getByLabel("Votre prénom et votre nom").fill("Camille Modèle");
  await signer.click();
  await expect(page.locator("#erreur")).toHaveText("Cochez la case pour donner votre accord.");
  await expect(page.getByLabel("Votre prénom et votre nom")).toHaveValue("Camille Modèle");
  if (process.env.CAPTURE_CLIENT) await page.screenshot({ path: `${process.env.CAPTURE_CLIENT}-signer-${project.name}.png`, fullPage: true });
  // La case cochée survit à une erreur sur le nom.
  await page.getByRole("checkbox").check();
  await page.getByLabel("Votre prénom et votre nom").fill("Camille");
  await signer.click();
  await expect(page.locator("#erreur")).toHaveText("Écrivez votre prénom et votre nom.");
  await expect(page.getByRole("checkbox")).toBeChecked();
  await page.getByLabel("Votre prénom et votre nom").fill("Camille Modèle");
  await signer.click();
  await expect(page.getByText(/^Signé par/)).toBeFocused();
  await expect(page.getByText(/^Signé par Camille Modèle, aujourd’hui/)).toBeVisible();
  const { rows } = await base.query("select s.*, d.etat, c.etape, c.action from cms.signatures s join cms.documents d on d.id = s.document_id join cms.clients c on c.id = d.client_id where d.id = $1", [devis.id]);
  expect(rows[0]).toMatchObject({ nom: "Camille Modèle", email: client.email, etat: "accepte", etape: "gagne" });
  expect(rows[0].accord).toContain(devis.numero);
  expect(rows[0].action).toContain("préparer la facture");
  expect(createHash("sha256").update(rows[0].pdf).digest("hex")).toBe(rows[0].pdf_empreinte);
  // La preuve ne change plus, même pour le code du site.
  await expect(base.query("update cms.signatures set nom = 'Autre' where document_id = $1", [devis.id])).rejects.toThrow("ne change plus");
  await expect(base.query("delete from cms.signatures where document_id = $1", [devis.id])).rejects.toThrow("ne change plus");

  await page.goto(`/espace/document/${facture.id}`);
  await page.getByRole("button", { name: "Copier : IBAN" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(emetteur.iban);
  await page.getByRole("button", { name: "Copier : Montant" }).click();
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe("1200,00");
  if (process.env.CAPTURE_CLIENT) await page.screenshot({ path: `${process.env.CAPTURE_CLIENT}-payer-${project.name}.png`, fullPage: true });
  expect((await page.request.get(`/espace/pdf/${facture.id}`)).headers()["content-type"]).toBe("application/pdf");
  for (const adresse of ["/espace", `/espace/document/${devis.id}`, `/espace/document/${facture.id}`]) {
    await page.setViewportSize({ width: Math.min(300, page.viewportSize()!.width), height: 700 });
    await page.goto(adresse);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), adresse).toBeLessThanOrEqual(300);
  }
});
