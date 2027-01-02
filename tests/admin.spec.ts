import { writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { Pool } from "pg";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StreamableHTTPClientTransport } from "@modelcontextprotocol/sdk/client/streamableHttp.js";
import { blog } from "../src/content/articles";
import { navigation } from "../src/content/site";
import { codeDuPas } from "../src/cms/codes";
import { VERSIONS } from "../src/content/admin/versions";

test.skip(!process.env.DATABASE_URL || !process.env.PAYLOAD_SECRET, "base ou clé absente : administration non testée");
test.describe.configure({ mode: "serial" });

const base = new Pool({ connectionString: process.env.DATABASE_URL, max: 1, allowExitOnIdle: true });
// Compte jetable, dans une base jetable.
const compte = { nom: "Essai", email: "essai@exemple.fr", password: "cabane-rouge-sur-la-digue" };

const CLE_GROQ = `gsk_${"essai".repeat(8)}`;

/** Répond comme Groq : la clé, puis la recherche, puis l'article. */
function fausseIA() {
  const article = {
    titre: "Un site pour un gîte : par où commencer", chapo: "Une page suffit pour commencer.", seo: { titre: "", description: "" },
    blocs: [{ type: "h2", texte: "Que faut-il montrer ?", elements: [] }, { type: "p", texte: "Voir [les sites](/sites-web) ou [ceci](https://invente.exemple/x). [À VÉRIFIER : le nombre de gîtes]", elements: [] }],
    sources: [{ titre: "Source lue", adresse: "https://exemple.fr/lue" }, { titre: "Source inventée", adresse: "https://invente.exemple/x" }],
    aVerifier: ["Le nombre de gîtes"],
  };
  return createServer((demande, reponse) => {
    let corps = "";
    demande.on("data", (d) => (corps += d));
    demande.on("end", () => {
      const connue = demande.headers.authorization === `Bearer ${CLE_GROQ}`;
      const contenu = corps.includes("browser_search") ? "- un fait | Source lue | https://exemple.fr/lue" : JSON.stringify(article);
      reponse.writeHead(connue ? 200 : 401, { "Content-Type": "application/json" }).end(JSON.stringify(connue ? { choices: [{ message: { content: contenu } }] } : {}));
    });
  }).listen(3199, "127.0.0.1");
}

async function ecrireAvecIA(page: Page) {
  const ia = fausseIA();
  await base.query("delete from cms.payload_kv");
  await page.goto("/admin/collections/articles");
  await page.getByRole("link", { name: "Écrire avec l’IA, ou coller un texte" }).tap();
  const cle = page.getByLabel("Clé", { exact: true });
  await cle.fill(`gsk_${"fausse".repeat(6)}`);
  await page.getByRole("button", { name: "Essayer et enregistrer" }).tap();
  await expect(page.getByText("Groq refuse cette clé")).toBeVisible();
  await cle.fill(CLE_GROQ);
  await page.getByRole("button", { name: "Essayer et enregistrer" }).tap();
  await expect(page.getByText("Votre clé Groq est enregistrée.")).toBeVisible();
  // Chiffrée dans la base, absente de la page.
  expect(JSON.stringify((await base.query("select data from cms.payload_kv")).rows)).not.toContain(CLE_GROQ);
  expect(await (await page.request.get("/admin/rediger")).text()).not.toContain(CLE_GROQ);

  await page.getByLabel("Sujet").fill("Un site pour un gîte");
  await page.getByRole("button", { name: "Écrire le brouillon" }).tap();
  await expect(page.getByRole("heading", { name: "Votre brouillon est prêt." })).toBeVisible();
  await expect(page.getByRole("link", { name: "Source lue" })).toBeVisible();
  await expect(page.getByText("Source inventée")).toHaveCount(0);
  const { rows: [brouillon] } = await base.query("select id, _status, relu, origine, corps::text as corps from cms.articles order by id desc limit 1");
  expect(brouillon).toMatchObject({ _status: "draft", relu: false, origine: "assiste" });
  expect(brouillon.corps).toContain("/sites-web");
  expect(brouillon.corps).not.toContain("invente.exemple");
  // Même relu, un article avec un point à vérifier ne se publie pas.
  expect((await page.request.patch(`/api/articles/${brouillon.id}`, { data: { relu: true, _status: "published" } })).status()).toBe(400);

  await page.goto("/admin/rediger/coller");
  await page.getByLabel("Votre texte").fill("# Mon texte\n\nUn paragraphe.\n\n## Une partie\n\n- un\n- deux");
  await page.getByRole("button", { name: "Mettre en page" }).tap();
  // Le même texte une seconde fois ne bute pas sur l'adresse déjà prise.
  await page.getByRole("button", { name: "En écrire un autre" }).tap();
  await page.getByLabel("Votre texte").fill("# Mon texte\n\nUn paragraphe.\n\n## Une partie\n\n- un\n- deux");
  await page.getByRole("button", { name: "Mettre en page" }).tap();
  await page.getByRole("link", { name: "Ouvrir le brouillon" }).tap();
  await expect(page.locator("#field-titre")).toHaveValue("Mon texte");
  await expect(page.locator(".rich-text-lexical h2", { hasText: "Une partie" })).toBeVisible();
  await base.query("delete from cms.payload_kv");
  ia.close();
}

const CLE_POSTHOG = `phx_${"essai".repeat(8)}`;

/** Le tableau des visites, avec un faux PostHog. */
async function lireLesVisites(page: Page) {
  const ici = new Date(Date.now() - 60_000).toISOString();
  const visite = ["s1", "v1", ici, 130, "La Rochelle", "FR", "Mobile", "www.google.com", null, [[ici, "$pageview", "/"], [ici, "$pageview", "/devis"], [ici, "devis_envoye", "/devis"]]];
  const posthog = createServer((demande, reponse) => {
    demande.resume().on("end", () => {
      const connue = demande.headers.authorization === `Bearer ${CLE_POSTHOG}`;
      reponse.writeHead(connue ? 200 : 403, { "Content-Type": "application/json" }).end(JSON.stringify(connue ? { results: [visite] } : {}));
    });
  }).listen(3198, "127.0.0.1");
  await page.goto("/admin/visites");
  const cle = page.getByLabel("Clé PostHog", { exact: true });
  await cle.fill(`phx_${"fausse".repeat(6)}`);
  await page.getByRole("button", { name: "Essayer et enregistrer" }).tap();
  await expect(page.getByText("PostHog refuse cette clé")).toBeVisible();
  await cle.fill(CLE_POSTHOG);
  await page.getByRole("button", { name: "Essayer et enregistrer" }).tap();
  await expect(page.getByRole("heading", { name: "Dernières visites" })).toBeVisible();
  await expect(page.getByText("Accueil › Devis")).toBeVisible();
  await expect(page.locator(".etiquette", { hasText: "Demande de devis envoyée" })).toBeVisible();
  // Chiffrée dans la base, absente de la page.
  expect(JSON.stringify((await base.query("select data from cms.payload_kv")).rows)).not.toContain(CLE_POSTHOG);
  expect(await (await page.request.get("/admin/visites")).text()).not.toContain(CLE_POSTHOG);
  // Les visites de Bertrand, connecté, ne comptent pas.
  expect((await page.request.get("/ici")).status()).toBe(204);
  await base.query("delete from cms.payload_kv");
  posthog.close();
}

/** L'IA du propriétaire, avec le client officiel du protocole : elle prépare, elle ne publie pas, et sa clé n'ouvre rien d'autre. */
/** Le numéro de version, ce qui a changé, et une erreur que l'on range une fois réglée. */
async function lireLesVersions(page: Page) {
  await base.query("insert into technique.erreurs (sorte, lieu, code, trace, version, nombre) values ('page', '/essai', 'TypeError', '', '1.0', 3)");
  await page.goto("/admin/versions");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Version ${VERSIONS[0].numero}`);
  await expect(page.getByText(VERSIONS[0].titre)).toBeVisible();
  const erreur = page.getByRole("listitem").filter({ hasText: "/essai · TypeError" });
  await expect(erreur).toContainText("3 fois");
  await erreur.getByRole("button", { name: "C’est réglé" }).tap();
  await expect(erreur).toHaveCount(0);
  await page.getByText(VERSIONS.at(-1)!.titre).tap();
  await expect(page.getByText("L’espace client : messages")).toBeVisible();
}

async function relierSonIA(page: Page, request: APIRequestContext) {
  await page.goto("/admin/securite");
  await page.getByRole("button", { name: "Relier mon Claude" }).tap();
  const codes = page.getByRole("region", { name: "Votre IA" }).locator(".cle code");
  await expect(codes).toHaveCount(2);
  const [adresse, cle] = (await codes.allInnerTexts()) as [string, string];
  if (process.env.CAPTURE_IA) await page.getByRole("region", { name: "Votre IA" }).screenshot({ path: process.env.CAPTURE_IA });
  // Seule l'empreinte est dans la base, et la clé ne revient pas dans la page.
  expect(JSON.stringify((await base.query("select data from cms.payload_kv")).rows)).not.toContain(cle);
  expect(await (await page.request.get("/admin/securite")).text()).not.toContain(cle);
  const entetes = { Authorization: `Bearer ${cle}` };
  for (const chemin of ["/api/clients", "/api/documents", "/api/comptes", "/exporter-clients"]) expect([401, 403], chemin).toContain((await fetch(new URL(chemin, adresse), { headers: entetes })).status);

  const ia = new Client({ name: "essai", version: "1" });
  await ia.connect(new StreamableHTTPClientTransport(new URL(adresse), { requestInit: { headers: entetes } }));
  type Contenu = { type: string; text?: string; mimeType?: string }[];
  const appeler = async (name: string, args = {}) => (await ia.callTool({ name, arguments: args })).content as Contenu;
  expect((await ia.listTools()).tools.map((o) => o.name).filter((n) => /publi|suppr|client|document/.test(n))).toEqual([]);

  const lien = (await appeler("lien_pour_envoyer_une_photo"))[0]!.text!;
  await page.goto(lien);
  const photo = page.locator('input[type="file"]');
  await photo.setInputFiles({ name: "faux.jpg", mimeType: "image/jpeg", buffer: Buffer.from("pas une photo") });
  await expect(page.getByText("Une photo ne s’ouvre pas")).toBeVisible();
  expect((await fetch(`${lien}/envoyer`, { method: "POST", body: "pas une photo" })).status).toBe(415);
  if (process.env.CAPTURE_PHOTO) await page.screenshot({ path: process.env.CAPTURE_PHOTO });
  await photo.setInputFiles(["public/partage.jpg", "public/partage.jpg", "public/partage.jpg"]);
  await expect(page.getByRole("heading", { name: "3 photos reçues" })).toBeVisible();
  // Dix photos par lien, pas une de plus.
  const { rows: [envoi] } = await base.query("select data from cms.payload_kv where key = 'ia-photo'");
  await base.query("update cms.payload_kv set data = $1 where key = 'ia-photo'", [{ ...envoi.data, images: Array(10).fill(envoi.data.images[0]) }]);
  expect((await fetch(`${lien}/envoyer`, { method: "POST", body: "encore" })).status, "un lien a une fin").toBe(410);
  await page.goto(lien);
  await expect(page.getByRole("heading", { name: "Ce lien ne marche plus" })).toBeVisible();

  await base.query("update cms.payload_kv set data = $1 where key = 'ia-photo'", [envoi.data]);
  const vues = await appeler("voir_les_photos");
  expect(vues.filter((v) => v.type === "image")).toHaveLength(3);
  const numeros = vues.flatMap((v) => (/numéro (\d+)/.exec(v.text ?? "") ?? []).slice(1).map(Number));
  const numero = numeros[0]!;
  const fiche = { nom: "Terrasse de l’IA", resume: "Une terrasse en bois.", pourQui: "Un gîte.", probleme: "Manger dehors.", reponse: "Une terrasse.", type: "site", formats: ["Site web"], cadre: "Essai", photos: [numero, numero] };
  expect((await appeler("preparer_une_realisation", fiche))[0]!.text).toContain("Pas encore de description");
  // Une image déjà décrite et venue d'ailleurs ne change pas.
  const { rows: [ancienne] } = await base.query("select id from cms.images where not (id = any($1)) limit 1", [numeros]);
  expect((await appeler("decrire_les_photos", { photos: [{ numero: ancienne.id, description: "Changée par l’IA" }] }))[0]!.text).toContain("ne viennent pas");
  await appeler("decrire_les_photos", { photos: numeros.map((n) => ({ numero: n, description: `Une image d’essai ${n}` })) });
  expect((await appeler("preparer_une_realisation", { ...fiche, _status: "published" }))[0]!.text).toContain("/admin/collections/realisations/");
  expect((await base.query("select _status from cms.realisations where nom = 'Terrasse de l’IA'")).rows).toEqual([{ _status: "draft" }]);

  // Une réalisation en ligne ne bouge pas : la proposition attend dans un brouillon.
  const { rows: [enLigne] } = await base.query("select id, slug, resume from cms.realisations where _status = 'published' limit 1");
  await appeler("proposer_une_modification", { id: enLigne.id, resume: "Changé par l’IA" });
  expect((await base.query("select _status, resume from cms.realisations where id = $1", [enLigne.id])).rows[0]).toEqual({ _status: "published", resume: enLigne.resume });
  expect(await (await page.request.get(`/realisations/${enLigne.slug}`)).text()).not.toContain("Changé par l’IA");
  expect((await appeler("lire_une_realisation", { id: enLigne.id }))[0]!.text).toContain("Changé par l’IA");

  // Le journal : préparé, invisible, puis publié par son propriétaire.
  const jour = { titre: "Une matinée aux Minimes", chapo: "Du vent, des voiles et un café.", blocs: [{ type: "p", texte: "Parti à 7 h, rentré à 12 h 30." }], photos: numeros };
  const cheminJour = /\/admin\/\S+$/.exec((await appeler("preparer_une_journee", jour))[0]!.text!)![0];
  // Les deux pages sont refaites ici : sinon la première lecture après « Publier » peut croiser l'enregistrement et garder l'ancienne liste.
  for (const adresse of ["/blog", "/blog/journal"]) expect(await (await page.request.get(adresse)).text(), adresse).not.toContain(jour.titre);
  await page.goto("/admin");
  const attente = page.getByRole("region", { name: "brouillons de votre IA" });
  await expect(attente.getByRole("link", { name: jour.titre })).toBeVisible();
  if (process.env.CAPTURES) await page.screenshot({ path: `${process.env.CAPTURES}/attente.png`, fullPage: true });
  await page.goto(cheminJour);
  await expect(page.getByText("Mes photos")).toBeVisible();
  await page.locator(".tabs-field__tab-button", { hasText: "Publier" }).tap();
  await page.locator("#field-relu").check();
  await page.locator("#action-save").tap();
  await expect.poll(async () => (await page.request.get("/blog/journal")).text()).toContain(jour.titre);
  expect(await (await page.request.get("/sitemap.xml")).text()).toContain("/blog/journal");
  await page.goto("/blog/journal");
  await page.getByRole("button", { name: `Une image d’essai ${numeros[1]}` }).tap();
  await expect(page.getByRole("dialog")).toContainText("2 / 3");
  await page.goto("/admin");
  await expect(attente.getByRole("link", { name: jour.titre })).toHaveCount(0);

  // Un article : pas de chiffre sans source, et un lien inventé redevient du texte.
  const article = { titre: "Un article de l’IA", chapo: "Une réponse.", categorie: "web", blocs: [{ type: "p", texte: "En moyenne 1 250 €, voir [ceci](https://invente.exemple/x)." }], sources: [] as object[] };
  expect((await appeler("preparer_un_article", article))[0]!.text).toContain("1 250");
  const pret = (await appeler("preparer_un_article", { ...article, sources: [{ titre: "Lue", adresse: "https://exemple.fr/lue" }] }))[0]!.text!;
  const idArticle = Number(/(\d+)$/.exec(pret)![1]);
  const { rows: [range] } = await base.query("select _status, relu, origine, corps::text as corps from cms.articles where id = $1", [idArticle]);
  expect(range).toMatchObject({ _status: "draft", relu: false, origine: "assiste" });
  expect(range.corps).not.toContain("invente.exemple");
  await appeler("modifier_un_article", { id: idArticle, titre: "Un titre changé" });
  const relu = JSON.parse((await appeler("lire_un_article", { id: idArticle }))[0]!.text!);
  expect(relu).toMatchObject({ titre: "Un titre changé", chapo: article.chapo, sources: [{ titre: "Lue" }] });
  expect(relu.blocs[0].texte).toContain("1 250");

  // Les textes du site : le visiteur ne voit rien avant la publication, et le reste de la page ne bouge pas.
  const textes = JSON.parse((await appeler("lire_les_textes_du_site"))[0]!.text!);
  expect(textes).not.toHaveProperty("facturation");
  await appeler("proposer_textes_accueil", { fin: { titre: "Un titre proposé" } });
  await appeler("proposer_tarifs", { resumeOptions: "Un résumé proposé." });
  expect(await (await request.get("/")).text()).not.toMatch(/Un titre proposé|Un résumé proposé/);
  const apres = JSON.parse((await appeler("lire_les_textes_du_site"))[0]!.text!);
  expect(apres.textes.fin).toEqual({ ...textes.textes.fin, titre: "Un titre proposé" });
  expect(apres.tarifs.liste).toEqual(textes.tarifs.liste);
  await page.goto("/admin/globals/textes");
  await page.locator("#action-save").tap();
  await expect.poll(async () => (await request.get("/")).text()).toContain("Un titre proposé");
  expect(await (await request.get("/")).text()).toContain(textes.textes.bertrand.titre);

  await page.goto("/admin/securite");
  await page.getByRole("button", { name: "Couper l’accès" }).tap();
  await expect(page.getByText("L’accès est coupé.")).toBeVisible();
  await expect(appeler("mes_realisations")).rejects.toThrow();
  await base.query("delete from cms.payload_kv");
}

/** Un entretien au téléphone, son résultat, la proposition, puis les prix. */
/** Bertrand crée le lien, le client répond sans compte, l'accueil prévient, puis le lien s'éteint. */
async function faireRemplirParLeClient(page: Page, client: string) {
  await page.goto(client);
  await page.getByRole("button", { name: "Le faire remplir par le client" }).tap();
  await expect(page).toHaveURL(/\/admin\/besoins\/\d+$/);
  const besoin = page.url();
  await page.getByRole("button", { name: "Créer le lien" }).tap();
  const lien = (await page.locator("[data-lien]").textContent())!;
  expect(lien).toMatch(/\/espace\/besoins\/[\w-]{43}$/);
  await expect(page.getByRole("link", { name: "L’envoyer par WhatsApp" })).toHaveAttribute("href", new RegExp(encodeURIComponent(lien)));
  await page.goto(besoin);
  await expect(page.getByText(/Un lien marche jusqu’au/)).toBeVisible();
  await expect(page.locator("[data-lien]")).toHaveCount(0);

  const chezLui = await (await page.context().browser()!.newContext()).newPage();
  await chezLui.goto(lien);
  await chezLui.getByRole("button", { name: "Passer" }).click();
  await chezLui.getByLabel("Me contacter").check();
  for (let n = 2; n <= 12; n++) {
    await chezLui.getByRole("button", { name: "Continuer" }).click();
    await expect(chezLui.getByText(`Question ${n} sur 12`)).toBeVisible();
  }
  await chezLui.getByRole("button", { name: "Envoyer mes réponses" }).click();
  await expect(chezLui.getByRole("heading", { level: 1 })).toHaveText("Merci, c’est envoyé");

  await page.goto("/admin");
  await page.getByRole("link", { name: "Camille Essai a rempli son questionnaire" }).tap();
  await expect(page).toHaveURL(besoin);
  await expect(page.getByText(/Le client a terminé le/)).toBeVisible();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Le projet conseillé");
  await page.goto("/admin");
  await expect(page.getByRole("link", { name: "Camille Essai a rempli son questionnaire" })).toHaveCount(0);
  await page.goto(besoin);
  await page.locator("summary", { hasText: "Désactiver le lien" }).tap();
  await page.getByRole("button", { name: "Oui, désactiver" }).tap();
  await expect(page.getByText("Un lien marche")).toHaveCount(0);
  await chezLui.reload();
  await expect(chezLui.getByRole("heading", { level: 1 })).toHaveText("Ce lien ne marche plus");
  await chezLui.context().close();
  await page.locator("summary", { hasText: "Supprimer" }).tap();
  await page.getByRole("button", { name: "Oui, supprimer ce questionnaire" }).tap();
  await expect(page).toHaveURL(client);
}

async function releverLesBesoins(page: Page, client: string) {
  await page.goto(client);
  await page.getByRole("button", { name: "Commencer l’entretien" }).tap();
  await expect(page).toHaveURL(/\/admin\/besoins\/\d+\/questions$/);
  const besoin = page.url().replace("/questions", "");
  const id = Number(besoin.split("/").at(-1));
  const lire = async () => (await base.query("select * from cms.besoins where id = $1", [id])).rows[0];
  const question = (nom: string) => expect(page.getByRole("heading", { level: 1 })).toHaveText(nom);
  const continuer = () => page.getByRole("button", { name: "Continuer" }).tap();
  await question("Que doit pouvoir faire un visiteur sur votre site ?");
  await page.getByLabel("Me contacter").check();
  await page.getByText("Un exemple ?").tap();
  await expect(page.getByText(/Une coiffeuse/)).toBeVisible();
  await continuer();
  await question("Qu’avez-vous déjà ?");
  await expect(page.getByRole("heading", { level: 1 })).toBeFocused();
  await expect(page.getByText("Réponses enregistrées")).toBeVisible();

  // On ferme, on revient depuis la fiche : même question, mêmes réponses.
  await page.goto(client);
  await page.getByRole("link", { name: /B-\d{4}-\d{3}/ }).tap();
  await question("Qu’avez-vous déjà ?");
  await page.getByRole("button", { name: "Retour" }).tap();
  await expect(page.getByLabel("Me contacter")).toBeChecked();
  await continuer();
  await continuer();
  await page.getByLabel("Quelques fois par an").check();
  await continuer();
  for (const qui of ["Moi", "Mon associé", "Vous, le prestataire"]) await page.getByLabel(qui, { exact: true }).check();
  if (process.env.CAPTURE_BESOINS) await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-question.png` });
  await expect(page.locator(".barre-admin")).toBeHidden();
  await continuer();
  await page.getByLabel("Oui, pour une personne").check();
  await page.getByLabel("Non", { exact: true }).check();
  await expect(page.getByLabel("Oui, pour une personne")).not.toBeChecked();
  await continuer();
  // La question sur les produits n'apparaît que pour un catalogue.
  await expect(page.getByText("Question 6 sur 12")).toBeVisible();
  await page.getByLabel("Oui, des produits d’un catalogue").check();
  await expect(page.getByText("Question 6 sur 13")).toBeVisible();
  await page.getByLabel("Je ne sais pas").check();
  await continuer();
  await page.getByLabel("Je ne sais pas").check();
  await continuer();
  await page.getByLabel("Documents").check();

  // Sans réseau : c'est dit, et rien n'est perdu.
  await page.route("**/admin/besoins/**", (route) => (route.request().method() === "POST" ? route.abort() : route.continue()));
  await continuer();
  await expect(page.getByText(/ne sont pas enregistrées/)).toBeVisible();
  await page.unroute("**/admin/besoins/**");
  await page.getByRole("button", { name: "Réessayer" }).tap();
  await expect(page.getByText("Réponses enregistrées")).toBeVisible();
  expect((await lire()).reponses.donnees).toEqual(["documents"]);
  await page.getByLabel("Lesquels ?").fill("Un logiciel de facturation");
  await continuer();
  await page.getByLabel("Faire les devis").check();
  await continuer();
  await page.getByLabel("500 à 1 000 €", { exact: true }).check();
  await continuer();
  await page.getByRole("button", { name: "Voir le résultat" }).tap();

  await expect(page).toHaveURL(besoin);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Un projet en 2 étapes");
  await expect(page.getByRole("region", { name: "À clarifier avec le client" })).toContainText("comment ses clients les reçoivent");
  await expect(page.getByRole("region", { name: "Alternative à l’étape 1" })).toContainText("il ne pourra plus rien modifier");
  const avant = await lire();
  expect(avant).toMatchObject({ statut: "termine", resultat: { regles: 4 } });

  // Une faute se dit sans vider les champs ; une proposition validée ne change plus.
  const proposition = page.getByRole("region", { name: "Ma proposition" });
  await proposition.getByLabel("Nom du projet").first().fill("Le site des essais");
  await proposition.getByLabel("Prix (€)").first().fill("beaucoup");
  await proposition.getByRole("button", { name: "Valider la proposition" }).tap();
  await expect(proposition.getByRole("alert")).toHaveText("Ce prix n’est pas un montant.");
  await expect(proposition.getByLabel("Nom du projet").first()).toHaveValue("Le site des essais");
  await proposition.getByLabel("Prix (€)").first().fill("1 250");
  await page.getByRole("textbox", { name: "Mes notes" }).fill("Préfère le matin");
  await page.getByRole("button", { name: "Enregistrer mes notes" }).tap();
  await expect.poll(async () => (await lire()).notes).toBe("Préfère le matin");
  await expect(proposition.getByLabel("Prix (€)").first()).toHaveValue("1 250");
  if (process.env.CAPTURE_BESOINS) await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-resultat.png`, fullPage: true });
  await proposition.getByRole("button", { name: "Valider la proposition" }).tap();
  await expect(proposition).toContainText(/1\s250\s€/);
  const validee = await lire();
  expect(validee).toMatchObject({ statut: "validee", resultat: avant.resultat });
  await page.goto(`${besoin}/questions`);
  await expect(page).toHaveURL(besoin);

  // Les exports : sans le nom du client, et le PDF avec la proposition validée.
  const { rows: [fiche] } = await base.query("select c.nom, c.email from cms.clients c join cms.besoins b on b.client_id = c.id where b.id = $1", [id]);
  await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.getByRole("button", { name: "Copier pour Claude" }).tap();
  await expect(page.getByText("Copié", { exact: true })).toBeVisible();
  const copie = await page.evaluate(() => navigator.clipboard.readText());
  expect(copie).toContain("Le site des essais : 1 250 €");
  expect(copie).not.toContain("Préfère le matin");
  for (const format of ["md", "json", "csv"]) for (const suite of ["", `&id=${id}`]) {
    const export_ = await page.request.get(`/exporter-besoins?format=${format}${suite}`);
    expect(export_.status(), format + suite).toBe(200);
    const texte = await export_.text();
    expect(texte).toContain("Le site des essais");
    for (const secret of [fiche.nom, fiche.email, "Préfère le matin"].filter(Boolean)) expect(texte, format + suite).not.toContain(secret);
  }
  expect((await page.request.get("/exporter-besoins?format=exe")).status()).toBe(400);
  const recap = await page.request.get(`/besoin-pdf/${id}`);
  expect(recap.headers()["content-type"]).toBe("application/pdf");
  if (process.env.CAPTURE_BESOINS) writeFileSync(`${process.env.CAPTURE_BESOINS}-recap.pdf`, await recap.body());

  // Un prix de fournisseur relevé arrive sur le résultat et dans le texte pour Claude.
  await page.goto("/admin/besoins/comparer");
  const o2 = page.getByRole("group", { name: "o2switch" });
  await o2.getByLabel("Prix relevé").fill("12 € par essai");
  await page.getByRole("button", { name: "Enregistrer les prix" }).tap();
  await expect(page.getByText(/Chaque prix a besoin de sa date/)).toBeVisible();
  await o2.getByLabel("Relevé le").fill("2027-01-01");
  await page.getByRole("button", { name: "Enregistrer les prix" }).tap();
  await expect(page.getByText("Les prix sont enregistrés.")).toBeVisible();
  if (process.env.CAPTURE_BESOINS) await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-comparer.png` });
  await page.goto(besoin);
  await page.locator("summary", { hasText: "Garder le site en ligne" }).tap();
  await expect(page.getByText(/12 € par essai, relevé le/)).toBeVisible();
  if (process.env.CAPTURE_BESOINS) {
    const telephone = page.viewportSize()!;
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-1440-valide.png`, fullPage: true });
    await page.setViewportSize(telephone);
  }

  // Le devis lié est forcément à ce client.
  await page.getByRole("combobox", { name: "Devis lié" }).selectOption({ index: 1 });
  await page.getByRole("button", { name: "Lier", exact: true }).tap();
  await expect(page.getByRole("region", { name: "Devis lié" }).getByRole("link")).toBeVisible();

  // Changer un prix ne change pas un projet déjà calculé. Le refaire, si.
  await page.goto("/admin/besoins/prix");
  const prix = page.getByLabel("Retouches, par heure (€)");
  const abonnement = page.getByRole("region", { name: "Site vitrine qu’il modifie lui-même" });
  await prix.fill("50");
  await abonnement.getByLabel("Taxe").selectOption("");
  await page.getByRole("button", { name: "Enregistrer les prix" }).tap();
  await expect(page.getByText(/Corrigez les champs/)).toBeVisible();
  await expect(abonnement.getByLabel("Taxe")).toHaveAttribute("aria-invalid", "true");
  await abonnement.getByLabel("Taxe").selectOption("TTC");
  await page.getByRole("button", { name: "Enregistrer les prix" }).tap();
  await expect(page.getByText("Les prix sont enregistrés.")).toBeVisible();
  if (process.env.CAPTURE_BESOINS) await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-prix.png`, fullPage: true });
  expect((await lire()).resultat).toEqual(avant.resultat);
  // Enregistrer les prix du catalogue a gardé ceux du comparatif.
  expect(await (await page.request.get("/exporter-besoins?format=md")).text()).toContain("12 € par essai");
  await page.goto(besoin);
  await page.getByRole("button", { name: "Rouvrir la proposition" }).tap();
  await page.locator("summary", { hasText: "Refaire avec les prix actuels" }).tap();
  await page.getByRole("button", { name: "Oui, refaire le calcul" }).tap();
  await expect.poll(async () => (await lire()).resultat.conseille.retouches).toBe(50_00);

  // Une réponse changée efface le résultat, qui ne correspondrait plus.
  await page.getByRole("link", { name: /^Modifier : Quelles informations/ }).tap();
  await page.getByLabel("Informations de santé").check();
  await continuer();
  await expect.poll(async () => (await lire()).resultat).toBeNull();
  await page.getByRole("button", { name: "Voir le résultat" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("À étudier à la main");
  await expect(page.getByLabel("Nom du projet")).toHaveValue("");

  for (const adresse of [besoin, `${besoin}/questions`, "/admin/besoins", "/admin/besoins/prix", "/admin/besoins/comparer", client]) {
    await page.goto(adresse);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), adresse).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  // Les mêmes écrans sur un ordinateur.
  const telephone = page.viewportSize()!;
  await page.setViewportSize({ width: 1440, height: 900 });
  for (const adresse of [besoin, "/admin/besoins", "/admin/besoins/prix", "/admin/besoins/comparer"]) {
    await page.goto(adresse);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), adresse).toBeLessThanOrEqual(1440);
    if (process.env.CAPTURE_BESOINS) await page.screenshot({ path: `${process.env.CAPTURE_BESOINS}-1440-${adresse.split("/").at(-1)}.png` });
  }
  await page.setViewportSize(telephone);
  await page.goto(besoin);
  await page.locator("summary", { hasText: "Supprimer" }).tap();
  await page.getByRole("button", { name: "Oui, supprimer ce questionnaire" }).tap();
  await expect(page).toHaveURL(client);
  expect(await lire()).toBeUndefined();
  await base.query("delete from cms.besoins_prix");
}

test("un visiteur n'accède à rien", async ({ page, request }) => {
  for (const adresse of ["realisations", "comptes", "globals/textes", "globals/tarifs", "payload-preferences", "articles", "clients", "echanges", "documents", "globals/facturation", "payload-kv", "images"])
    expect((await request.get(`/api/${adresse}`)).status(), adresse).toBe(403);
  expect((await request.post("/api/realisations", { data: { nom: "Intrus" } })).status()).toBe(403);
  expect((await request.post("/api/comptes/appareils/retirer", { data: { session: "x" } })).status()).toBe(401);
  expect((await request.post("/api/graphql", { data: { query: "{ __typename }" } })).status()).toBe(404);
  for (const adresse of ["/admin", "/admin/demandes", "/admin/clients", "/admin/clients/1", "/admin/clients/1/espace", "/admin/documents", "/admin/documents/1", "/admin/besoins", "/admin/besoins/1", "/admin/besoins/1/questions", "/admin/besoins/prix", "/admin/besoins/comparer", "/admin/rediger", "/admin/rediger/coller", "/admin/visites", "/admin/versions", "/apercu?page=/realisations/zenith"]) {
    await page.goto(adresse);
    await expect(page, adresse).toHaveURL(/\/admin\/(login|create-first-user)/);
  }
  for (const adresse of ["/exporter-clients", "/exporter-recettes", "/exporter-besoins?format=json", "/exporter-besoins?format=md&id=1", "/besoin-pdf/1", "/document-pdf/1", "/document-pdf/1?original", "/fichier-client/1"]) expect((await request.get(adresse)).status(), adresse).toBe(401);
  expect((await request.get("/apercu?page=//exemple.fr")).status()).toBe(400);
  for (const headers of [undefined, { Authorization: "Bearer " }, { Authorization: `Bearer ${"x".repeat(43)}` }]) expect((await request.post("/ia", { headers, data: {} })).status()).toBe(401);
  expect((await request.post("/espace/photo/invente/envoyer", { data: "x" })).status()).toBe(410);
});

test("depuis un téléphone : modifier le site, garder un brouillon, traiter une demande", async ({ browser, page, request }, { project }) => {
  test.skip(project.name !== "mobile", "un seul passage : ce parcours change le contenu");
  test.slow();
  const { rows } = await base.query("insert into rappels (telephone, emplacement, empreinte) values ('+33612345678', 'hero', 'essai') returning id");

  // Créer son compte : l'adresse se lit, l'œil montre le mot de passe, une faute se dit sous le champ.
  await page.goto("/admin");
  await expect(page).toHaveURL(/create-first-user/);
  await page.getByLabel("Prénom").fill(compte.nom);
  await page.getByLabel("E-mail").fill(compte.email);
  await expect(page.getByLabel("E-mail")).toHaveValue(compte.email);
  const secret = page.getByLabel("Mot de passe", { exact: true });
  const confirmation = page.getByLabel("Le même, une seconde fois");
  await secret.fill("court");
  await page.getByRole("button", { name: "Créer mon compte" }).tap();
  await expect(page.getByText("Il faut 12 caractères au moins.")).toBeVisible();
  await expect(secret).toBeFocused();
  await secret.fill(compte.password);
  await confirmation.fill(compte.password);
  await expect(secret).toHaveAttribute("type", "password");
  await page.getByRole("button", { name: "Afficher le mot de passe" }).first().tap();
  await expect(secret).toHaveAttribute("type", "text");
  await expect(confirmation).toHaveAttribute("type", "password");
  expect((await request.post("/api/comptes/first-register", { data: { ...compte, password: "motdepasse123" } })).status(), "règle tenue par le serveur").toBe(400);
  await page.getByRole("button", { name: "Créer mon compte" }).tap();

  // Double authentification, puis déconnexion.
  await expect(page).toHaveURL(/securite/);
  await page.getByRole("button", { name: "Activer", exact: true }).tap();
  const cle = (await page.locator(".cle code").innerText()).replaceAll(" ", "");
  const pas = () => Math.floor(Date.now() / 30_000);
  const premier = codeDuPas(cle, pas());
  await page.getByLabel("Code à 6 chiffres").fill(premier);
  await page.getByRole("button", { name: "Valider" }).tap();
  await expect(page.locator(".codes-secours li")).toHaveCount(8);
  const codes = await page.locator(".codes-secours li").allInnerTexts();
  const moi = await (await page.request.get("/api/comptes/me")).text();
  const liste = await (await page.request.get("/api/comptes?showHiddenFields=true")).text();
  const ecran = await (await page.request.get("/admin/account")).text();
  expect(ecran).toContain(compte.email);
  // L'écran connaît le nom des champs, jamais la clé, même chiffrée.
  expect(ecran).not.toContain((await base.query("select double_secret from cms.comptes")).rows[0].double_secret);
  for (const reponse of [moi, liste]) expect(reponse).not.toMatch(/double(Active|Secret|Codes|Pas|Attente)/);
  await page.request.patch(`/api/comptes/${JSON.parse(moi).user.id}`, { data: { doubleActive: false } });

  // Aucun chemin ne donne de session sans un code neuf.
  const identifiants = { email: compte.email, password: compte.password };
  const connexion = (code?: unknown) => request.post("/api/comptes/login", { data: { ...identifiants, code } });
  for (const code of [undefined, "", { a: 1 }, premier]) {
    const reponse = await connexion(code);
    expect(reponse.status(), String(code)).toBe(401);
    expect(await reponse.text()).not.toContain("token");
    expect(reponse.headers()["set-cookie"]).toBeUndefined();
  }

  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(compte.email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(compte.password);
  await page.getByRole("button", { name: "Se connecter" }).tap();
  await page.getByRole("button", { name: "Je n’ai pas mon téléphone" }).tap();
  await page.getByLabel("Code de secours").fill(codes[0]!.toLowerCase());
  await page.getByRole("button", { name: "Valider" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Bonjour ${compte.nom}`);
  expect((await connexion(codes[0])).status(), "un code de secours ne sert qu'une fois").toBe(401);

  // Cent essais en même temps ne contournent pas la limite, et le bon code ne passe plus pendant le blocage.
  await base.query("update cms.comptes set login_attempts = 0, lock_until = null, double_pas = 0");
  await Promise.all(Array.from({ length: 12 }, () => connexion("000000")));
  expect((await base.query("select lock_until > now() as bloque from cms.comptes")).rows[0].bloque).toBe(true);
  expect((await connexion(codeDuPas(cle, pas()))).status()).toBe(401);
  await base.query("update cms.comptes set login_attempts = 0, lock_until = null, double_pas = 0");
  const entree = await request.post("/api/comptes/login", { data: { ...identifiants, code: codeDuPas(cle, pas()) } });
  expect(entree.status()).toBe(200);
  expect(await entree.text()).not.toMatch(/double(Active|Secret|Codes)/);

  // Appareil de confiance : la case tient 90 jours, sans elle 12 heures, et un appareil retiré est déconnecté tout de suite.
  const heures = (jeton: string) => (JSON.parse(Buffer.from(jeton.split(".")[1]!, "base64url").toString()).exp - Date.now() / 1000) / 3600;
  expect(Math.round(heures((await entree.json()).token))).toBe(12);
  await base.query("update cms.comptes set double_active = false");
  await page.context().clearCookies();
  await page.goto("/admin/login");
  await page.getByLabel("E-mail").fill(compte.email);
  await page.getByLabel("Mot de passe", { exact: true }).fill(compte.password);
  await page.getByLabel("Rester connecté sur cet appareil").check();
  await page.getByRole("button", { name: "Se connecter" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(`Bonjour ${compte.nom}`);
  const jeton = async () => (await page.context().cookies()).find((c) => c.name === "payload-token")!;
  expect(Math.round(heures((await jeton()).value) / 24)).toBe(90);
  expect((await jeton()).httpOnly).toBe(true);
  await base.query("update espace.appareils set vu_le = now() - interval '5 days'");
  const renouvele = await page.request.post("/api/comptes/refresh-token");
  expect(Math.round(heures((await renouvele.json()).refreshedToken) / 24), "chaque visite repousse la fin").toBe(90);
  expect((await base.query("select vu_le > now() - interval '1 minute' as neuf from espace.appareils")).rows[0].neuf).toBe(true);
  expect(Math.round(heures((await (await request.post("/api/comptes/refresh-token")).json()).refreshedToken)), "un renouvellement ne rend pas de confiance").toBe(12);
  const perdu = await browser.newContext({ userAgent: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0.0.0 Safari/537.36" });
  expect((await perdu.request.post("/api/comptes/login", { data: { ...identifiants, confiance: true } })).status()).toBe(200);
  expect((await perdu.request.get("/api/realisations")).status()).toBe(200);
  await page.goto("/admin/securite");
  await expect(page.locator(".appareils li")).toHaveCount(2);
  await expect(page.locator(".appareils li").first()).toContainText("Cet appareil");
  await page.getByRole("button", { name: "Retirer : Chrome sur Windows" }).tap();
  await expect(page.locator(".appareils li")).toHaveCount(1);
  expect((await perdu.request.get("/api/realisations")).status(), "déconnecté tout de suite").toBe(403);
  expect((await perdu.request.post("/api/comptes/refresh-token")).status()).toBe(403);
  await perdu.close();

  // Le dernier compte ne se supprime pas : sinon le premier venu pourrait créer le sien.
  const { rows: [seul] } = await base.query("select id from cms.comptes");
  expect((await page.request.delete(`/api/comptes/${seul.id}`)).status()).toBe(409);
  await page.request.delete(`/api/comptes?where[id][equals]=${seul.id}`);
  expect((await base.query("select 1 from cms.comptes")).rows).toHaveLength(1);

  // Un prix change : la page déjà construite suit, sans nouvelle mise en ligne.
  await page.goto("/admin/globals/tarifs");
  await page.getByRole("button", { name: "Mentions", exact: true }).tap();
  const mention = page.locator("#field-aPart");
  const avant = await mention.inputValue();
  await mention.fill(`${avant} Essai.`);
  await page.locator("#action-save").tap();
  await expect.poll(async () => (await request.get("/sites-web")).text()).toContain("par mois. Essai.");
  await mention.fill(avant);
  await page.locator("#action-save").tap();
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
  // Une liste ouverte cache ce qu'il y a dessous : son fond n'est pas transparent.
  await page.locator("#field-categorie .rs__control").tap();
  await expect(page.locator(".rs__menu")).toHaveCSS("background-color", /^rgb\(/);
  await page.keyboard.press("Escape");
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
  const donnees = await page.locator('script[type="application/ld+json"]').allTextContents();
  expect(donnees.map((d) => JSON.parse(d)["@type"])).toEqual(["BlogPosting", "BreadcrumbList"]);
  for (const liste of ["/sitemap.xml", "/blog/flux.xml"]) expect(await (await request.get(liste)).text(), liste).toContain(adresse);

  await ecrireAvecIA(page);
  await lireLesVisites(page);
  await lireLesVersions(page);
  await relierSonIA(page, request);

  await page.goto("/admin/demandes");
  const demande = page.getByRole("listitem").filter({ has: page.locator(`input[name="id"][value="${rows[0].id}"]`), hasText: "Rappel demandé" });
  await expect(demande.getByRole("link", { name: "Appeler" })).toHaveAttribute("href", "tel:+33612345678");
  await demande.getByRole("button", { name: "C’est fait" }).tap();
  await expect(demande).toHaveCount(0);
  expect((await base.query("select traite_le from rappels where id = $1", [rows[0].id])).rows[0].traite_le).not.toBeNull();

  // Une demande de presque un an se rappelle toute seule ; une plus récente non, et l'effacer demande un geste.
  const vieille = async (telephone: string, age: string, traitee: string | null) =>
    (await base.query("insert into rappels (telephone, emplacement, empreinte, cree_le, traite_le) values ($1, 'hero', 'essai', now() - $2::interval, now() - $3::interval) returning id", [telephone, age, traitee])).rows[0].id as string;
  const aEffacer = await vieille("+33611111111", "3 years", "340 days");
  const jamaisTraitee = await vieille("+33622222222", "340 days", null);
  const recente = await vieille("+33633333333", "3 years", "300 days");
  await page.goto("/admin");
  await page.getByRole("link", { name: "2 demandes à effacer" }).tap();
  await expect(page).toHaveURL(/etat=a-effacer/);
  const fiche = (id: string) => page.locator("li", { has: page.locator(`input[name="id"][value="${id}"]`) });
  await expect(fiche(recente)).toHaveCount(0);
  await expect(fiche(aEffacer)).toContainText("À effacer avant le");
  if (process.env.CAPTURE) await page.screenshot({ path: process.env.CAPTURE });
  await fiche(aEffacer).getByRole("button", { name: "Garder un an de plus" }).tap();
  await expect(fiche(aEffacer)).toHaveCount(0);
  await fiche(jamaisTraitee).getByText("Supprimer", { exact: true }).tap();
  await fiche(jamaisTraitee).getByRole("button", { name: "Oui, supprimer" }).tap();
  await expect(page.getByText("Rien à effacer.")).toBeVisible();
  const reste = await base.query("select id from rappels where id = any($1) order by id", [[aEffacer, jamaisTraitee, recente]]);
  expect(reste.rows.map((r) => r.id)).toEqual([aEffacer, recente]);

  // Une demande devient une fiche client, qui se suit jusqu'au contrat.
  const { rows: [devis] } = await base.query(
    `insert into devis (type_projet, besoin, nom, telephone, email, empreinte, precisions) values ('site', 'Un site pour mon gîte', 'Camille Essai', '+33612345678', 'camille@exemple.fr', 'essai', '{"taille":"plusieurs","fonctions":["google"],"budget":"1000-3000"}') returning id`,
  );
  await page.goto("/admin/demandes");
  await fiche(devis.id).filter({ hasText: "Camille Essai" }).getByRole("button", { name: "Créer sa fiche" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Camille Essai");
  await expect(page.getByRole("region", { name: "Historique" })).toContainText("Un site pour mon gîte");
  await expect(page.getByText("Répondre à sa demande de devis")).toBeVisible();
  const client = page.url();
  await expect.poll(async () => (await base.query("select traite_le from devis where id = $1", [devis.id])).rows[0].traite_le).not.toBeNull();
  const etape = (nom: string) => page.getByRole("region", { name: "Étape", exact: true }).getByRole("button", { name: nom });
  await expect(etape("À contacter")).toHaveAttribute("aria-pressed", "true");
  await page.getByLabel("Ce qui s’est dit").fill("Rappeler après les fêtes");
  await page.getByLabel("Me le rappeler").selectOption("Dans une semaine");
  await page.getByRole("button", { name: "Noter", exact: true }).tap();
  await expect(page.getByRole("region", { name: "Historique" })).toContainText("Rappeler après les fêtes");
  await expect(page.getByLabel("Ce qui s’est dit")).toHaveValue("");
  await expect(etape("Contacté")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Le relancer", { exact: true })).toBeVisible();
  if (process.env.CAPTURE_FICHE) await page.screenshot({ path: process.env.CAPTURE_FICHE, fullPage: true });

  // Un devis se fait en cochant, puis devient une facture d'acompte et une facture de solde.
  await base.query("update cms.clients set adresse = '2 quai Modèle', code_postal = '17000', ville = 'La Rochelle' where email = 'camille@exemple.fr'");
  await page.getByRole("button", { name: "Nouveau devis" }).tap();
  await expect(page).toHaveURL(/\/admin\/documents\/\d+\/modifier$/);
  await page.getByLabel("Titre", { exact: true }).fill("Site du gîte");
  // Sa demande a déjà coché deux prestations ; la seconde n'est finalement pas proposée.
  await expect(page.getByRole("region", { name: "Sa demande" })).toContainText("Budget : 1");
  await expect(page.getByRole("checkbox", { name: /Site de 4 pages/ })).toBeChecked();
  if (process.env.CAPTURE_DEMANDE) await page.screenshot({ path: process.env.CAPTURE_DEMANDE });
  await page.getByRole("checkbox", { name: /Référencement local/ }).uncheck();
  await page.getByRole("checkbox", { name: /^Blog/ }).check();
  await page.getByRole("checkbox", { name: /^Blog/ }).uncheck();
  await page.getByRole("button", { name: "Ajouter une ligne" }).tap();
  await page.getByLabel("Prestation", { exact: true }).last().fill("Photos sur place");
  await page.getByLabel("Quantité").last().fill("1,5");
  await page.getByLabel("Prix (€)").last().fill("200");
  await page.getByLabel("Remise", { exact: true }).fill("100");
  await expect(page.locator(".pied-editeur")).toContainText(/1\s400\s€/);
  if (process.env.CAPTURE_DEVIS) await page.screenshot({ path: process.env.CAPTURE_DEVIS, fullPage: true });
  await page.getByRole("button", { name: "Enregistrer" }).tap();
  await expect(page.getByText("il manque")).toContainText("votre SIRET");
  await page.goto("/admin/globals/facturation");
  await page.locator("#field-siret").fill("12345678200002");
  await page.locator("#field-adresse").fill("1 rue de l’Exemple");
  await page.locator("#field-email").fill("contact@exemple.fr");
  await page.locator("#action-save").tap();
  await expect(page.getByText("C’est enregistré.")).toBeVisible();
  await page.goto("/admin/documents");
  await page.getByRole("link", { name: /Camille Essai/ }).tap();
  await page.locator("summary", { hasText: "Finaliser" }).tap();
  await page.getByRole("button", { name: "Oui, finaliser le devis" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Devis D-\d{4}-\d{3,}$/);
  const devisFini = page.url();
  const pdf = await page.request.get(devisFini.replace("/admin/documents/", "/document-pdf/"));
  expect(pdf.headers()["content-type"]).toBe("application/pdf");
  expect((await pdf.body()).subarray(0, 5).toString()).toBe("%PDF-");
  await page.getByRole("button", { name: "Accepté" }).tap();
  await page.getByRole("button", { name: /Facturer l’acompte de 420/ }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Facture d’acompte (brouillon)");
  const finaliser = async () => {
    await page.locator("summary", { hasText: "Finaliser" }).tap();
    await page.getByRole("button", { name: "Oui, finaliser la facture" }).tap();
  };
  await finaliser();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Facture d’acompte F-/);
  await page.getByRole("button", { name: "C’est payé" }).tap();
  await expect(page.getByText(/^Payée le/)).toBeVisible();
  await page.goto(devisFini);
  await page.getByRole("button", { name: /Facturer le solde de 980/ }).tap();
  await finaliser();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Facture du solde F-/);
  if (process.env.CAPTURE_FACTURE) await page.screenshot({ path: process.env.CAPTURE_FACTURE, fullPage: true });
  // La base elle-même refuse qu'une facture change ou disparaisse.
  await expect(base.query("update cms.documents set net = 1 where sorte = 'facture' and numero is not null")).rejects.toThrow("ne change plus");
  await expect(base.query("delete from cms.documents where sorte = 'facture'")).rejects.toThrow("ne se supprime pas");
  await base.query("update cms.documents set etat = 'emis' where etat = 'emis'");
  await page.locator("summary", { hasText: "Annuler avec un avoir" }).tap();
  await page.getByRole("button", { name: "Oui, créer l’avoir" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Avoir A-/);
  await page.goto(devisFini);
  await expect(page.getByRole("button", { name: /Facturer le solde de 980/ })).toBeVisible();
  expect(await (await page.request.get("/exporter-recettes")).text()).toMatch(/Facture d’acompte F-.*;420,00;Virement/);
  await page.goto(client);
  await expect(page.getByRole("region", { name: "Historique" })).toContainText(/Facture d’acompte F-.* payée/);
  await expect(page.getByText("Supprimer", { exact: true })).toHaveCount(0);

  await releverLesBesoins(page, client);
  await faireRemplirParLeClient(page, client);

  // La même personne ne peut pas avoir deux fiches, et une faute se dit sous le champ.
  await page.goto("/admin/clients/nouveau");
  await page.getByLabel("Entreprise ou nom").fill("Doublon");
  await page.getByLabel("Téléphone").fill("06 12");
  await page.getByRole("button", { name: "Créer la fiche" }).tap();
  await expect(page.getByText("Ce numéro n’est pas complet.")).toBeVisible();
  await expect(page.getByLabel("Entreprise ou nom")).toHaveValue("Doublon");
  await page.getByLabel("Téléphone").fill("06 12 34 56 78");
  await page.getByRole("button", { name: "Créer la fiche" }).tap();
  await expect(page.getByRole("link", { name: "Camille Essai" })).toBeVisible();

  // Import : une ligne bonne, une déjà connue, une à corriger.
  await page.goto("/admin/clients/importer");
  const fichier = { name: "essai.csv", mimeType: "text/csv", buffer: Buffer.from("Entreprise;Téléphone;Ville\nCafé Essai;0698765432;La Rochelle\nEncore Camille;0612345678;\nFaux;12;") };
  await page.getByLabel("Votre fichier").setInputFiles(fichier);
  await page.getByRole("button", { name: "Importer", exact: true }).tap();
  await expect(page.getByText("1 fiche ajoutée, 1 déjà connue.")).toBeVisible();
  await expect(page.getByText("Ligne 4 : Téléphone")).toBeVisible();
  await page.goto("/admin/clients?onglet=prospects&q=cafe");
  await expect(page.getByRole("link", { name: /Café Essai/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Camille Essai/ })).toHaveCount(0);
  const export_ = await (await page.request.get("/exporter-clients")).text();
  expect(export_).toContain("Camille Essai;;+33612345678;camille@exemple.fr");

  // Gagné : la fiche passe chez les clients et sa relance s'efface. Presque un an sans échange : un prospect se rappelle, pas un client.
  await page.goto(client);
  await etape("Gagné").tap();
  await expect(etape("Gagné")).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByText("Rien de prévu.")).toBeVisible();
  await base.query("update cms.clients set dernier_echange = now() - interval '340 days' where nom in ('Camille Essai', 'Café Essai')");
  await page.goto("/admin");
  await page.getByRole("link", { name: "Une fiche client à effacer" }).tap();
  await page.getByRole("link", { name: /Café Essai/ }).tap();
  await page.getByText("Supprimer", { exact: true }).tap();
  await page.getByRole("button", { name: "Oui, supprimer" }).tap();
  await expect(page).toHaveURL(/\/admin\/clients$/);
  await page.goto("/admin/clients?onglet=clients");
  await expect(page.getByRole("link", { name: /Camille Essai/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /Café Essai/ })).toHaveCount(0);
  await page.goto(client);
  await page.locator("summary", { hasText: "Ne plus contacter" }).tap();
  await page.getByRole("button", { name: "Oui, ne plus contacter" }).tap();
  await expect(page.getByRole("link", { name: "Appeler" })).toHaveCount(0);

  await page.goto(devisFini);
  await page.getByRole("button", { name: "Faire une nouvelle version" }).tap();
  await expect(page).toHaveURL(/modifier$/);

  // Espace client : le lien s'affiche une fois, le client choisit son mot de passe, signe et écrit.
  await page.getByRole("button", { name: "Enregistrer" }).tap();
  await page.locator("summary", { hasText: "Finaliser" }).tap();
  await page.getByRole("button", { name: "Oui, finaliser le devis" }).tap();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(/^Devis D-/);
  const devisSigne = page.url();
  await page.goto(client);
  await page.getByRole("link", { name: "L’inviter" }).tap();
  await page.getByRole("button", { name: "Créer le lien d’invitation" }).tap();
  const lien = await page.locator("[data-lien]").innerText();
  if (process.env.CAPTURE_INVITATION) await page.screenshot({ path: process.env.CAPTURE_INVITATION, fullPage: true });
  expect((await base.query("select invitation from espace.acces where client_id = $1", [client.split("/").pop()])).rows[0].invitation).not.toBe(lien.split("/").pop());
  const chezLui = await browser.newContext({ viewport: page.viewportSize(), hasTouch: true, isMobile: true });
  const sien = await chezLui.newPage();
  await sien.goto(lien);
  await expect(sien.getByLabel("E-mail")).toHaveValue("camille@exemple.fr");
  await sien.getByLabel("Mot de passe", { exact: true }).fill("bateau-vert-sous-la-pluie");
  await sien.getByRole("button", { name: "Ouvrir mon espace" }).tap();
  await expect(sien).toHaveURL(/\/espace$/);
  await sien.getByRole("link", { name: /Lire et signer/ }).tap();
  await sien.getByLabel("Votre prénom et votre nom").fill("Camille Essai");
  await sien.getByRole("checkbox").check();
  await sien.getByRole("button", { name: "Signer le devis" }).tap();
  await expect(sien.getByText(/^Signé par Camille Essai/)).toBeVisible();
  await sien.goto("/espace");
  await sien.getByLabel("Votre message").fill("C’est signé !");
  await sien.getByRole("button", { name: "Envoyer", exact: true }).tap();
  await expect(sien.locator(".bulle")).toHaveText("C’est signé !");
  await page.goto("/admin");
  await page.getByRole("link", { name: /Camille Essai vous a écrit/ }).tap();
  await expect(page.locator(".bulle")).toHaveText("C’est signé !");
  await page.getByLabel("Votre message").fill("Merci, je commence lundi.");
  await page.getByRole("button", { name: "Envoyer", exact: true }).tap();
  await expect(page.locator(".bulle")).toHaveCount(2);
  if (process.env.CAPTURE_ESPACE) await page.screenshot({ path: process.env.CAPTURE_ESPACE, fullPage: true });
  await page.goto(devisSigne);
  await expect(page.getByText(/^Signé en ligne par Camille Essai/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Je me suis trompé" })).toHaveCount(0);
  if (process.env.CAPTURE_PREUVE) await page.screenshot({ path: process.env.CAPTURE_PREUVE, fullPage: true });
  const original = await page.request.get(`${devisSigne.replace("/admin/documents/", "/document-pdf/")}?original`);
  expect((await original.body()).subarray(0, 5).toString()).toBe("%PDF-");
  // La sauvegarde du Drive trouve en base le PDF de chaque document finalisé, signature comprise.
  await expect
    .poll(async () => (await base.query("select count(*)::int as n, bool_or(p.signe) as signe, bool_and(encode(substring(p.pdf from 1 for 5), 'escape') = '%PDF-') as pdf from cms.documents d left join cms.pdfs p on p.document_id = d.id where d.numero is not null and d.client_id = $1", [client.split("/").pop()])).rows[0])
    .toMatchObject({ signe: true, pdf: true });
  // Avis et logo : Bertrand demande, le client répond, le site ne montre que ce qui est accepté et publié.
  await expect(async () => expect((await sien.request.get("/avis")).status()).toBe(404)).toPass();
  await page.goto(`${client}/espace`);
  await page.getByLabel("Quel travail ?").fill("Site d’essai");
  await page.getByRole("button", { name: "Demander un avis" }).tap();
  await expect(page.getByText("Pas encore d’avis.")).toBeVisible();
  await sien.goto("/espace");
  await sien.locator("input[type=file]").setInputFiles("public/partage.jpg");
  await expect(sien.getByRole("link", { name: "Télécharger partage.jpg" })).toBeVisible();
  await sien.getByRole("textbox", { name: "Votre avis" }).fill("Site clair, livré à l’heure.\nLes photos ont pris du temps.");
  await sien.getByRole("button", { name: "Envoyer mon avis" }).tap();
  await expect(sien.locator("#erreur-avis")).toHaveText("Cochez la case pour que je puisse le publier.");
  await expect(sien.getByRole("textbox", { name: "Votre avis" })).toHaveValue(/livré à l’heure/);
  await sien.getByRole("checkbox").check();
  if (process.env.CAPTURE_AVIS_CLIENT) await sien.locator("#avis").screenshot({ path: process.env.CAPTURE_AVIS_CLIENT });
  await sien.getByRole("button", { name: "Envoyer mon avis" }).tap();
  await expect(sien.getByText("Merci. Je le lis")).toBeVisible();
  await sien.getByRole("button", { name: "Donner mon accord" }).tap();
  await expect(sien.getByText(/^Vous avez donné votre accord/)).toBeVisible();
  expect((await sien.request.get("/avis")).status()).toBe(404);

  await page.goto("/admin");
  await page.getByRole("link", { name: /a laissé un avis/ }).tap();
  await expect(page.locator("#avis")).toBeVisible();
  // Le client change son texte pendant la lecture : l'ancienne version ne part pas.
  await base.query("update cms.avis set texte = texte || ' Merci.' where client_id = $1", [client.split("/").pop()]);
  await page.getByRole("button", { name: "Publier", exact: true }).tap();
  await expect(page.getByText(/vient de modifier son avis/)).toBeVisible();
  await page.getByRole("button", { name: "Publier", exact: true }).tap();
  await expect(page.getByText(/^En ligne depuis/)).toBeVisible();
  await page.getByRole("button", { name: "Montrer sur l’accueil" }).tap();
  await expect(page.getByRole("button", { name: "Retirer de l’accueil" })).toBeVisible();
  await page.getByLabel("Votre réponse, affichée sous l’avis").fill("Merci à vous.");
  await page.getByRole("button", { name: "Enregistrer la réponse" }).tap();
  await expect.poll(async () => (await base.query("select reponse from cms.avis where client_id = $1", [client.split("/").pop()])).rows[0].reponse).toBe("Merci à vous.");
  await page.getByRole("button", { name: "Montrer sur le site" }).tap();
  await expect(page.getByText("Le logo est sur l’accueil.")).toBeVisible();
  if (process.env.CAPTURE_AVIS_ADMIN) await page.screenshot({ path: process.env.CAPTURE_AVIS_ADMIN, fullPage: true });

  await sien.goto("/");
  const confiance = sien.getByRole("region", { name: "Ils m’ont fait confiance" });
  await expect(confiance.getByText("Site clair, livré à l’heure.")).toBeVisible();
  await expect(confiance.getByText("Merci à vous.")).toBeVisible();
  await expect(confiance.getByRole("img")).toHaveCount(1);
  await confiance.getByRole("link", { name: "Voir la page des avis" }).tap();
  await expect(sien.getByRole("heading", { level: 1 })).toHaveText("Avis de mes clients");
  await expect(sien.getByText(/^Publié le/)).toBeVisible();
  expect(await sien.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(sien.viewportSize()!.width);

  // Le client reprend tout : le site l'oublie aussitôt, image comprise.
  await sien.goto("/espace");
  await sien.locator("summary", { hasText: "Retirer mon avis" }).tap();
  await sien.getByRole("button", { name: "Oui, le retirer" }).tap();
  await expect(sien.getByRole("button", { name: "Envoyer mon avis" })).toBeVisible();
  await sien.locator("summary", { hasText: "Retirer mon accord" }).tap();
  await sien.getByRole("button", { name: "Oui, retirer", exact: true }).tap();
  await expect(sien.getByRole("button", { name: "Donner mon accord" })).toBeVisible();
  expect((await sien.request.get("/avis")).status()).toBe(404);
  expect(await (await sien.request.get("/")).text()).not.toContain("Ils m’ont fait confiance");
  expect((await base.query("select 1 from cms.images where alt like 'Logo de %'")).rows).toHaveLength(0);

  // Fermer l'accès met le client dehors tout de suite.
  await page.goto(`${client}/espace`);
  await page.locator("summary", { hasText: "Fermer l’accès" }).tap();
  await page.getByRole("button", { name: "Oui, fermer l’accès" }).tap();
  await expect(page.getByText("Pas encore invité.")).toBeVisible();
  await sien.goto("/espace");
  await expect(sien).toHaveURL(/connexion/);
  await chezLui.close();

  for (const adresse of [`${client}/espace`, devisSigne, devisFini, "/admin/documents", "/admin/documents/nouveau", "/admin/globals/facturation", client, `${client}/modifier`, "/admin/clients", "/admin/clients/importer", "/admin/clients/annuaire", "/admin", "/admin/demandes", "/admin/collections/realisations", "/admin/collections/images", "/admin/collections/articles", "/admin/globals/textes"]) {
    await page.goto(adresse);
    expect(await page.evaluate(() => document.documentElement.scrollWidth), adresse).toBeLessThanOrEqual(page.viewportSize()!.width);
  }
  // Les factures d'essai ne s'effacent qu'en levant la garde, ce que le site ne sait pas faire.
  await base.query("set session_replication_role = replica");
  await base.query("delete from cms.signatures where email = 'camille@exemple.fr'");
  await base.query("set session_replication_role = default");
  await base.query("alter table cms.documents disable trigger garder_documents");
  await base.query("delete from cms.documents where client_id in (select id from cms.clients where email = 'camille@exemple.fr')");
  await base.query("alter table cms.documents enable trigger garder_documents");
  await base.query("delete from cms.facturation");
  await base.query("delete from cms.echanges where client_id in (select id from cms.clients where email = 'camille@exemple.fr')");
  await base.query("delete from cms.clients where email = 'camille@exemple.fr'");
  await base.query("delete from devis where empreinte = 'essai'");
  await base.query("delete from cms.realisations where nom = 'Brouillon d’essai'");
  await base.query("delete from rappels where empreinte = 'essai'");
});
