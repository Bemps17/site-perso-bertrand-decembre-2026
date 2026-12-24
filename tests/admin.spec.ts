import { expect, test } from "@playwright/test";
import { Pool } from "pg";
import { blog } from "../src/content/articles";
import { navigation } from "../src/content/site";

test.skip(!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET, "base ou clé absente : administration non testée");
test.describe.configure({ mode: "serial" });

const base = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, allowExitOnIdle: true });
// Compte jetable, dans une base jetable.
const compte = { nom: "Essai", email: "essai@exemple.fr", password: "motdepasse-essai" };

test("un visiteur n'accède à rien", async ({ page, request }) => {
  for (const adresse of ["realisations", "comptes", "globals/textes", "globals/tarifs", "payload-preferences", "articles"])
    expect((await request.get(`/api/${adresse}`)).status(), adresse).toBe(403);
  expect((await request.post("/api/realisations", { data: { nom: "Intrus" } })).status()).toBe(403);
  expect((await request.post("/api/graphql", { data: { query: "{ __typename }" } })).status()).toBe(404);
  for (const adresse of ["/admin", "/admin/demandes", "/apercu?page=/realisations/zenith"]) {
    await page.goto(adresse);
    await expect(page, adresse).toHaveURL(/\/admin\/(login|create-first-user)/);
  }
  expect((await request.get("/apercu?page=//exemple.fr")).status()).toBe(400);
});

test("depuis un téléphone : modifier le site, garder un brouillon, traiter une demande", async ({ page, request }, { project }) => {
  test.skip(project.name !== "mobile", "un seul passage : ce parcours change le contenu");
  test.slow();
  const { rows } = await base.query("insert into rappels (telephone, emplacement, empreinte) values ('+33612345678', 'hero', 'essai') returning id");

  await request.post("/api/comptes/first-register", { data: { ...compte, "confirm-password": compte.password } });
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(compte.email);
  await page.getByLabel("Mot de passe").fill(compte.password);
  await page.getByRole("button", { name: "Se connecter" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Bonjour ${compte.nom}`);

  // Un prix change : la page déjà construite suit, sans nouvelle mise en ligne.
  await page.goto("/admin/globals/tarifs");
  await page.getByRole("button", { name: "Mentions", exact: true }).tap();
  const mention = page.locator("#field-aPart");
  const avant = await mention.inputValue();
  await mention.fill(`${avant} Essai.`);
  await page.getByRole("button", { name: "Enregistrer" }).tap();
  await expect.poll(async () => (await request.get("/sites-web")).text()).toContain("par mois. Essai.");
  await mention.fill(avant);
  await page.getByRole("button", { name: "Enregistrer" }).tap();
  await expect.poll(async () => (await request.get("/sites-web")).text()).not.toContain("par mois. Essai.");

  // Un brouillon ne se voit pas sur le site.
  await page.goto("/admin/collections/realisations/create");
  await page.getByLabel("Nom du projet").fill("Brouillon d’essai");
  await page.getByRole("button", { name: "Garder en brouillon" }).tap();
  await page.waitForURL(/realisations\/\d+/);
  expect((await request.get("/realisations/brouillon-d-essai")).status()).toBe(404);
  expect(await (await request.get("/realisations")).text()).not.toContain("Brouillon d’essai");

  // Un article du blog : pas de publication sans relecture, puis tout le site suit.
  const { rows: [article] } = await base.query("select id, slug, titre from cms.articles where slug = 'james-webb-galaxie-lointaine'");
  const adresse = `/blog/${article.slug}`;
  // Remis en brouillon si un essai précédent l'a publié.
  if ((await request.get(adresse)).status() === 200) {
    await page.request.patch(`/api/articles/${article.id}`, { data: { _status: "draft" } });
    await page.request.patch(`/api/articles/${article.id}?draft=true`, { data: { relu: false, _status: "draft" } });
  }
  await expect.poll(async () => (await request.get(adresse)).status()).toBe(404);
  await page.goto(`/admin/collections/articles/${article.id}`);
  await page.getByRole("button", { name: "Publier", exact: true }).last().waitFor();
  const publier = page.locator("#action-save");
  await publier.tap();
  await expect(page.locator(".payload-toast-item.toast-error")).toBeVisible();
  expect((await request.get(adresse)).status()).toBe(404);
  await page.locator(".tabs-field__tab-button", { hasText: "Publier" }).tap();
  await page.locator("#field-relu").check();
  await publier.tap();
  await expect.poll(async () => (await request.get(adresse)).status()).toBe(200);
  await page.goto("/");
  await page.getByRole("button", { name: navigation.ouvrir }).tap();
  await page.getByRole("dialog", { name: navigation.menu }).getByRole("link", { name: navigation.blog.texte }).tap();
  await expect(page).toHaveURL(/\/blog$/);
  await page.getByRole("link", { name: article.titre }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(article.titre);
  await expect(page.getByText(blog.assiste)).toBeVisible();
  const donnees = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(donnees.map((d) => JSON.parse(d)["@type"])).toEqual(["BlogPosting", "BreadcrumbList"]);
  for (const liste of ["/sitemap.xml", "/blog/flux.xml"]) expect(await (await request.get(liste)).text(), liste).toContain(adresse);

  await page.goto("/admin/demandes");
  const demande = page.getByRole("listitem").filter({ has: page.locator(`input[name="id"][value="${rows[0].id}"]`), hasText: "Rappel demandé" });
  await expect(demande.getByRole("link", { name: "Appeler" })).toHaveAttribute("href", "tel:+33612345678");
  await demande.getByRole("button", { name: "C’est fait" }).tap();
  await expect(demande).toHaveCount(0);
  expect((await base.query("select traite_le from rappels where id = $1", [rows[0].id])).rows[0].traite_le).not.toBeNull();

  for (const adresse of ["/admin", "/admin/demandes", "/admin/collections/realisations", "/admin/collections/images", "/admin/collections/articles", "/admin/globals/textes"]) {
    await page.goto(adresse);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), adresse).toBeLessThanOrEqual(0);
  }
  await base.query("delete from cms.realisations where nom = 'Brouillon d’essai'");
  await base.query("delete from rappels where empreinte = 'essai'");
});
