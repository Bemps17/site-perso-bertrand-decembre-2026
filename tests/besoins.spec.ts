import { createHash, randomBytes } from "node:crypto";
import { expect, test, type Page } from "@playwright/test";
import { Pool } from "pg";

test.skip(!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET, "base ou clé absente : questionnaire non testé");

const base = new Pool({ connectionString: process.env.DATABASE_URL, max: 2, allowExitOnIdle: true });
const empreinte = (jeton: string) => createHash("sha256").update(jeton).digest("base64url");

async function creer(fin = "30 days") {
  const jeton = randomBytes(32).toString("base64url");
  const unique = randomBytes(5).toString("hex");
  const { rows: [client] } = await base.query("insert into cms.clients (nom, email, etape, origine, dernier_echange, notes) values ($1, $2, 'devis', 'saisie', now() - interval '100 days', 'note secrète') returning id", [`Essai ${unique}`, `${unique}@exemple.fr`]);
  const { rows: [besoin] } = await base.query("insert into cms.besoins (client_id, reference, statut, notes) values ($1, $2, 'envoye', 'note secrète') returning id", [client.id, `B-2099-${unique}`]);
  await base.query("insert into espace.besoins_liens (besoin_id, empreinte, fin) values ($1, $2, now() + $3::interval)", [besoin.id, empreinte(jeton), fin]);
  const lire = async () => (await base.query("select b.*, l.fini_le, c.dernier_echange > now() - interval '1 hour' as frais from cms.besoins b join espace.besoins_liens l on l.besoin_id = b.id join cms.clients c on c.id = b.client_id where b.id = $1", [besoin.id])).rows[0];
  return { id: besoin.id as number, adresse: `/espace/besoins/${jeton}`, nom: `Essai ${unique}`, lire };
}
const titre = (page: Page) => page.getByRole("heading", { level: 1 });
const sansDebordement = async (page: Page) => expect(await page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth)).toBeLessThanOrEqual(0);
/** Passe toutes les questions qui restent, puis envoie. */
async function envoyer(page: Page) {
  const envoi = page.getByRole("button", { name: "Envoyer mes réponses" });
  while (!(await envoi.isVisible())) {
    const avant = await titre(page).textContent();
    await page.getByRole("button", { name: "Continuer" }).click();
    await expect(titre(page)).not.toHaveText(avant!);
  }
  await envoi.click();
}
const photo = (page: Page, nom: string) => process.env.CAPTURE_BESOINS && page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-${test.info().project.name}-${nom}.png` });

test("le client répond seul, s'arrête, revient, et ne voit jamais un prix", async ({ page, browser }) => {
  const { id, adresse, nom, lire } = await creer();
  // Tout ce que le serveur envoie au navigateur, pages et réponses d'actions.
  const recu: Promise<string>[] = [];
  page.on("response", (r) => {
    if (r.url().includes("/espace/besoins/")) recu.push(r.text().catch(() => ""));
  });
  const reponse = await page.goto(adresse);
  expect(reponse!.headers()["x-robots-tag"]).toContain("noindex");
  await expect(titre(page)).toContainText("Douze questions simples");
  await expect(page.getByText("Vos réponses restent entre nous")).toBeVisible();
  await photo(page, "accueil");
  await sansDebordement(page);
  await page.getByRole("button", { name: "Suivant" }).click();
  await expect(titre(page)).toBeFocused();
  await page.getByRole("button", { name: "Suivant" }).click();
  await page.getByRole("button", { name: "Commencer" }).click();
  await expect(titre(page)).toHaveText("Que doit pouvoir faire un visiteur sur votre site ?");
  await page.getByLabel("Acheter").check();
  await photo(page, "question");
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByText("Réponses enregistrées")).toBeVisible();

  // Il revient, depuis un autre appareil : même question, sans l'accueil, avec ses réponses.
  const ailleurs = await (await browser.newContext()).newPage();
  await ailleurs.goto(adresse);
  await expect(titre(ailleurs)).toHaveText("Qu’avez-vous déjà ?");
  await ailleurs.getByRole("button", { name: "Retour" }).click();
  await expect(ailleurs.getByLabel("Acheter")).toBeChecked();
  await ailleurs.close();

  const continuer = async (question: string) => {
    await page.getByRole("button", { name: "Continuer" }).click();
    await expect(titre(page)).toHaveText(question);
  };
  await continuer("À quelle fréquence le contenu changera-t-il ?");
  await page.getByLabel("Chaque mois").check();
  await continuer("Qui fera ces changements ?");
  await page.getByLabel("Moi", { exact: true }).check();
  await expect(page.getByRole("button", { name: "Envoyer mes réponses" })).toHaveCount(0);
  await envoyer(page);
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  await expect(page.getByText("Je reviens vers vous avec une proposition.")).toBeVisible();
  await expect(page.getByText("Chaque mois")).toBeVisible();
  await photo(page, "merci");
  await sansDebordement(page);

  const fini = await lire();
  expect(fini).toMatchObject({ statut: "termine", frais: true, reponses: { but: ["acheter"], frequence: ["par-mois"] } });
  expect(fini.fini_le).not.toBeNull();
  const tout = (await Promise.all(recu)).join("\n");
  expect(tout).toContain("Chaque mois");
  // Ni le projet, ni ses outils, ni les notes, ni le nom du client, ni son numéro.
  const secrets = ["note secrète", "VITRINE", "OVHcloud", "premiereAnnee", "aPartirDe", nom, fini.reference];
  expect(secrets.filter((s) => tout.includes(s)).map((s) => tout.slice(tout.indexOf(s) - 60, tout.indexOf(s) + 60))).toEqual([]);

  // Le lien ouvre encore le résumé, mais n'écrit plus.
  await page.goto(adresse);
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  await base.query("update espace.besoins_liens set empreinte = null, fin = null where besoin_id = $1", [id]);
  await page.goto(adresse);
  await expect(titre(page)).toHaveText("Ce lien ne marche plus");
});

test("un lien faux, expiré, éteint ou terminé n'écrit rien", async ({ page, browser }) => {
  for (const adresse of ["/espace/besoins/1", `/espace/besoins/${randomBytes(32).toString("base64url")}`, (await creer("-1 minute")).adresse]) {
    await page.goto(adresse);
    await expect(titre(page), adresse).toHaveText("Ce lien ne marche plus");
  }
  // Éteint pendant qu'il répond : rien n'est écrit, et c'est dit.
  const { id, adresse, lire } = await creer();
  await page.goto(adresse);
  await page.getByRole("button", { name: "Passer" }).click();
  await page.getByLabel("Me contacter").check();
  await base.query("update espace.besoins_liens set fin = now() - interval '1 minute' where besoin_id = $1", [id]);
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByText(/ne sont pas enregistrées/)).toBeVisible();
  expect(await lire()).toMatchObject({ statut: "envoye", reponses: {} });

  // Terminé dans un autre onglet : l'ancien onglet n'écrase rien et montre le résumé.
  const double = await creer();
  await page.goto(double.adresse);
  await page.getByRole("button", { name: "Passer" }).click();
  const autre = await (await browser.newContext()).newPage();
  await autre.goto(double.adresse);
  await autre.getByRole("button", { name: "Passer" }).click();
  await autre.getByLabel("Acheter").check();
  await envoyer(autre);
  await expect(titre(autre)).toHaveText("Merci, c’est envoyé");
  await page.getByLabel("Me contacter").check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  expect((await double.lire()).reponses.but).toEqual(["acheter"]);
});

test("les envois sont comptés", async ({ page }) => {
  const { id, adresse, lire } = await creer();
  await base.query("insert into espace.essais (cle) select $1 from generate_series(1, 150)", [empreinte(`besoin ${id}`)]);
  await page.goto(adresse);
  await page.getByRole("button", { name: "Passer" }).click();
  await page.getByLabel("Acheter").check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await expect(page.getByText(/ne sont pas enregistrées/)).toBeVisible();
  expect((await lire()).reponses).toEqual({});
});

test("envoyer pendant que la réponse d'avant s'enregistre encore", async ({ page }) => {
  const { id, adresse, lire } = await creer();
  await base.query("update cms.besoins set reponses = '{\"but\": [\"acheter\"]}', question = 'budget', statut = 'en-cours' where id = $1", [id]);
  await page.goto(adresse);
  await page.route("**/espace/besoins/**", async (route) => {
    if (route.request().method() === "POST") await new Promise((r) => setTimeout(r, 700));
    await route.continue();
  });
  await page.getByLabel("500 à 1 000 €", { exact: true }).check();
  await page.getByRole("button", { name: "Continuer" }).click();
  await page.getByLabel("Réserver").check();
  await expect(page.getByText("Enregistrement…")).toBeVisible();
  await page.getByRole("button", { name: "Envoyer mes réponses" }).dblclick();
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  expect(await lire()).toMatchObject({ statut: "termine", reponses: { budget: { creation: "500-1000" }, futur: { choix: ["reserver"] } } });
});

test("il explique son besoin lui-même, sans passer par les questions", async ({ page }) => {
  const { adresse, lire } = await creer();
  await page.goto(adresse);
  await page.getByRole("button", { name: "J’ai un besoin précis" }).click();
  await expect(titre(page)).toHaveText("Expliquez votre besoin avec vos mots");
  await page.getByRole("button", { name: "Revenir aux questions" }).click();
  await expect(titre(page)).toHaveText("Que doit pouvoir faire un visiteur sur votre site ?");
  await page.getByRole("button", { name: "Votre besoin n’est pas dans la liste" }).click();
  await expect(titre(page)).toBeFocused();
  await page.getByLabel("Votre besoin", { exact: true }).fill("Une appli pour suivre mes ruches.\nJ’en ai quarante.");
  await photo(page, "libre");
  await sansDebordement(page);
  await page.getByRole("button", { name: "Envoyer mes réponses" }).click();
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  await expect(page.getByText("Une appli pour suivre mes ruches.")).toBeVisible();
  await expect(page.getByText("Qu’avez-vous déjà ?")).toHaveCount(0);
  expect(await lire()).toMatchObject({ statut: "a-etudier", reponses: { libre: "Une appli pour suivre mes ruches.\nJ’en ai quarante." }, resultat: { etapes: [] } });
});

test("il cherche un outil, pas un site : moins de questions", async ({ page }) => {
  const { adresse, lire } = await creer();
  await page.goto(adresse);
  await page.getByRole("button", { name: "Passer" }).click();
  await page.getByLabel("Je cherche plutôt un outil").check();
  await expect(page.getByText("Question 1 sur 7")).toBeVisible();
  await envoyer(page);
  await expect(titre(page)).toHaveText("Merci, c’est envoyé");
  expect(await lire()).toMatchObject({ statut: "termine", resultat: { conseille: { solution: "OUTIL_SUR_MESURE" } } });
});
