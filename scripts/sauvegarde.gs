/**
 * Sauvegarde du site dans Google Drive, chaque lundi matin : textes, réalisations, tarifs, demandes, images,
 * et un dossier par client avec ses devis, ses factures, vos échanges et ses fichiers.
 *
 * Mode d'emploi : choisir « installer » dans la barre du haut, puis « Exécuter ». Une seule fois suffit.
 * En cas de panne, Google vous envoie un e-mail.
 *
 * Ce fichier tourne dans Google Apps Script. L'original est dans le dépôt : scripts/sauvegarde.gs.
 * L'accès ne permet que de lire, sans les comptes de l'administration.
 */
var BASE = "[ADRESSE DE LA BASE, COMPTE « sauvegarde »]";
var FICHIERS = { adresse: "[ADRESSE DU STOCKAGE]", cle: "[CLÉ EN LECTURE SEULE]", secret: "[SECRET]" };

var DOSSIER = "Sauvegardes du site";
var SEMAINES_GARDEES = 12;
// Tables sans intérêt pour une restauration, ou secrètes (comptes). Les anciennes versions (_…_v) sont aussi laissées.
var IGNOREES = ["cms.comptes", "cms.comptes_sessions", "cms.payload_kv", "cms.payload_locked_documents", "cms.payload_locked_documents_rels", "cms.payload_preferences", "cms.payload_preferences_rels", "cms.pdfs"];
// Google arrête un script après six minutes : au-delà de quatre, la suite part dans une nouvelle exécution.
var FIN = Date.now() + 4 * 60 * 1000;

function installer() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "sauvegarder") ScriptApp.deleteTrigger(t);
  });
  sauvegarder();
  ScriptApp.newTrigger("sauvegarder").timeBased().onWeekDay(ScriptApp.WeekDay.MONDAY).atHour(6).create();
  console.log("C'est installé. Prochaine sauvegarde lundi matin.");
}

function sauvegarder() {
  var racine = dossier(DriveApp.getRootFolder(), DOSSIER);
  var donnees = lireBase();
  var jour = Utilities.formatDate(new Date(), "Europe/Paris", "yyyy-MM-dd");
  var textes = dossier(racine, "Données");
  var nom = "site-" + jour + ".json";
  var ancien = textes.getFilesByName(nom);
  if (ancien.hasNext()) ancien.next().setContent(JSON.stringify(donnees, null, 2));
  else textes.createFile(nom, JSON.stringify(donnees, null, 2), "application/json");
  var ajoutees = copierImages(dossier(racine, "Images"), donnees["cms.images"]);
  effacerAnciennes(textes);
  console.log("Données enregistrées dans " + nom + ". Nouvelles images : " + ajoutees + " sur " + donnees["cms.images"].length + ".");
  copierClients(racine, donnees);
}

/** Reprend la copie des dossiers là où le temps a manqué. */
function continuer() {
  retirerSuite();
  copierClients(dossier(DriveApp.getRootFolder(), DOSSIER), lireBase());
}

function retirerSuite() {
  ScriptApp.getProjectTriggers().forEach(function (t) {
    if (t.getHandlerFunction() === "continuer") ScriptApp.deleteTrigger(t);
  });
}

function lireBase() {
  var tables = requete(
    "select table_schema || '.' || table_name as nom, has_table_privilege(format('%I.%I', table_schema, table_name), 'select') as lisible " +
      "from (select schemaname as table_schema, tablename as table_name from pg_tables where schemaname in ('cms', 'public')) t order by 1",
  ).filter(function (t) {
    return IGNOREES.indexOf(t.nom) < 0 && !/^cms\._/.test(t.nom);
  });
  var fermees = tables.filter(function (t) { return !vrai(t.lisible); }).map(function (t) { return t.nom; });
  // Mieux vaut une alerte qu'une sauvegarde incomplète sans le savoir.
  if (fermees.length) throw new Error("Tables absentes de la sauvegarde, accès à donner : " + fermees.join(", "));
  // Une seule requête : toutes les tables sont lues au même instant.
  var champs = tables.map(function (t) {
    var p = t.nom.split(".");
    return "'" + t.nom + "', (select coalesce(json_agg(x), '[]'::json) from \"" + p[0] + '"."' + p[1] + '" x)';
  });
  var tout = requete("select json_build_object(" + champs.join(", ") + ")::text as tout")[0].tout;
  return JSON.parse(tout);
}

function vrai(v) {
  return v === true || v === "t" || v === "true";
}

function requete(sql) {
  var hote = BASE.match(/@([^/:]+)/)[1];
  var reponse = UrlFetchApp.fetch("https://" + hote + "/sql", {
    method: "post",
    contentType: "application/json",
    headers: { "Neon-Connection-String": BASE },
    payload: JSON.stringify({ query: sql, params: [] }),
    muteHttpExceptions: true,
  });
  if (reponse.getResponseCode() !== 200) throw new Error("La base a répondu " + reponse.getResponseCode() + " : " + reponse.getContentText().slice(0, 300));
  return JSON.parse(reponse.getContentText()).rows;
}

function copierImages(dossierImages, images) {
  var deja = {};
  var fichiers = dossierImages.getFiles();
  while (fichiers.hasNext()) deja[fichiers.next().getName()] = true;
  var ajoutees = 0;
  images.forEach(function (image) {
    // La taille distingue une image remplacée sous le même nom : les deux versions sont gardées.
    var nom = image.id + "-" + image.filesize + "-" + image.filename;
    if (!image.url || deja[nom]) return;
    dossierImages.createFile(UrlFetchApp.fetch(image.url).getBlob().setName(nom));
    ajoutees++;
  });
  return ajoutees;
}

/** Les demandes contiennent des coordonnées : au-delà de douze semaines, les anciens fichiers vont à la corbeille. */
function effacerAnciennes(textes) {
  var fichiers = [];
  var tous = textes.getFiles();
  while (tous.hasNext()) {
    var f = tous.next();
    if (/^site-\d{4}-\d{2}-\d{2}\.json$/.test(f.getName())) fichiers.push(f);
  }
  fichiers.sort(function (a, b) { return a.getName() < b.getName() ? 1 : -1; });
  fichiers.slice(SEMAINES_GARDEES).forEach(function (f) { f.setTrashed(true); });
}

/* ---------- Un dossier par client ---------- */

var ECHANGES = { appel: "Appel", message: "Message", email: "E-mail", rdv: "Rendez-vous", note: "Note", demande: "Demande", etape: "Étape", opposition: "Opposition", document: "Document" };

/**
 * « Clients / Nom (n° 12) » : Échanges.txt, les PDF, et deux sous-dossiers de fichiers.
 * Le numéro retrouve le dossier si le client change de nom. Vos propres fichiers, ajoutés à la main, ne sont jamais touchés.
 */
function copierClients(racine, d) {
  var parent = dossier(racine, "Clients");
  var connus = {};
  var dossiers = parent.getFolders();
  while (dossiers.hasNext()) {
    var trouve = dossiers.next();
    var id = /\(n° (\d+)\)$/.exec(trouve.getName());
    if (id) connus[id[1]] = trouve;
  }
  var pdfs = {};
  requete("select document_id, nom, signe from cms.pdfs").forEach(function (p) { pdfs[p.document_id] = p; });
  var bilan = { dossiers: 0, ajoutes: 0, soucis: [], reste: false };

  d["cms.clients"].forEach(function (c) {
    var du = function (table) { return d[table].filter(function (x) { return x.client_id === c.id; }); };
    var documents = du("cms.documents").filter(function (x) { return x.numero; });
    var messages = du("cms.messages");
    var fichiers = du("cms.fichiers").filter(function (x) { return x.pret_le; });
    var existe = connus[c.id];
    delete connus[c.id];
    // Une entreprise jamais contactée n'a pas besoin d'un dossier : elle est déjà dans « Données ».
    if (!existe && c.etape !== "gagne" && !documents.length && !messages.length && !fichiers.length) return;
    var nom = c.nom + " (n° " + c.id + ")";
    var sien = existe || parent.createFolder(nom);
    if (sien.getName() !== nom) sien.setName(nom);
    if (sien.getDescription()) sien.setDescription("");
    bilan.dossiers++;

    var voulus = {};
    documents.forEach(function (doc) {
      var p = pdfs[doc.id];
      if (!p) return void bilan.soucis.push("PDF pas encore prêt : " + doc.numero + ". Ouvrez l'accueil de l'administration, puis relancez.");
      var signe = vrai(p.signe);
      voulus[p.nom + ".pdf"] = function () { return lirePdf(signe ? "cms.signatures" : "cms.pdfs", doc.id); };
      if (signe) voulus[p.nom + " signé.pdf"] = function () { return lirePdf("cms.pdfs", doc.id); };
    });
    ranger(sien, voulus, bilan);
    [["Fichiers du client", true], ["Fichiers envoyés au client", false]].forEach(function (sorte) {
      var siens = fichiers.filter(function (f) { return f.du_client === sorte[1]; });
      var deja = sien.getFoldersByName(sorte[0]);
      if (!siens.length && !deja.hasNext()) return;
      var copies = {};
      siens.forEach(function (f) {
        copies[f.nom.replace(/(\.[^.]+)$/, " (" + f.id + ")$1")] = function () { return telecharger(f); };
      });
      ranger(dossier(sien, sorte[0]), copies, bilan);
    });
    ecrireEchanges(sien, resume(c, documents, messages, fichiers, du("cms.echanges")));
  });
  Object.keys(connus).forEach(function (id) { oublier(connus[id]); });

  console.log("Dossiers de clients : " + bilan.dossiers + ". Fichiers ajoutés : " + bilan.ajoutes + ".");
  if (bilan.reste) {
    retirerSuite();
    ScriptApp.newTrigger("continuer").timeBased().after(60 * 1000).create();
    console.log("Il en reste : la suite part toute seule dans une minute.");
  }
  // Tout le reste est déjà copié. L'erreur sert à vous prévenir par e-mail.
  if (bilan.soucis.length) throw new Error(bilan.soucis.length + " fichier(s) non copié(s). " + bilan.soucis.slice(0, 5).join(" "));
}

/** Ajoute ce qui manque. La description « Copié du site » reconnaît nos copies parmi vos propres fichiers. */
function ranger(ou, voulus, bilan) {
  var presents = {};
  var fichiers = ou.getFiles();
  while (fichiers.hasNext()) {
    var f = fichiers.next();
    var nom = f.getName();
    if (!/ du site/.test(f.getDescription() || "") || nom === "Échanges.txt") continue;
    if (voulus[nom]) {
      presents[nom] = true;
      if (f.getDescription() !== "Copié du site") f.setDescription("Copié du site");
    } else oublier(f);
  }
  Object.keys(voulus).forEach(function (nom) {
    if (presents[nom]) return;
    if (Date.now() > FIN) return void (bilan.reste = true);
    try {
      ou.createFile(voulus[nom]().setName(nom)).setDescription("Copié du site");
      bilan.ajoutes++;
    } catch (e) {
      bilan.soucis.push(nom + " : " + e.message);
    }
  });
}

/** Ce qui a quitté le site reste encore douze semaines, puis va à la corbeille : une fausse manœuvre se rattrape, un client effacé disparaît. */
function oublier(element) {
  var depuis = /^Effacé du site le (\d{4}-\d{2}-\d{2})$/.exec(element.getDescription() || "");
  if (!depuis) element.setDescription("Effacé du site le " + Utilities.formatDate(new Date(), "Europe/Paris", "yyyy-MM-dd"));
  else if (Date.now() - new Date(depuis[1]).getTime() > SEMAINES_GARDEES * 7 * 86400000) element.setTrashed(true);
}

function ecrireEchanges(ou, texte) {
  var deja = ou.getFilesByName("Échanges.txt");
  if (!deja.hasNext()) return void ou.createFile("Échanges.txt", texte, "text/plain").setDescription("Copié du site");
  var f = deja.next();
  if (f.getBlob().getDataAsString("UTF-8") !== texte) f.setContent(texte);
}

function resume(c, documents, messages, fichiers, echanges) {
  var quand = function (x) { return Utilities.formatDate(new Date(x), "Europe/Paris", "dd/MM/yyyy HH:mm"); };
  var lignes = [c.nom, ""];
  [["Interlocuteur", c.interlocuteur], ["Téléphone", c.telephone], ["E-mail", c.email], ["Adresse", [c.adresse, c.code_postal, c.ville].filter(Boolean).join(" ")], ["Site", c.site], ["SIRET", c.siret], ["À savoir", c.notes]].forEach(function (x) {
    if (x[1]) lignes.push(x[0] + " : " + x[1]);
  });
  var suite = [];
  echanges.forEach(function (e) { suite.push([e.le, ECHANGES[e.sorte] || e.sorte, e.texte]); });
  messages.forEach(function (m) { suite.push([m.cree_le, m.du_client ? "Message du client" : "Votre message", m.texte]); });
  fichiers.forEach(function (f) { suite.push([f.pret_le, f.du_client ? "Fichier du client" : "Votre fichier", f.nom + " (" + f.id + ")"]); });
  suite.sort(function (a, b) { return new Date(a[0]) - new Date(b[0]); });
  lignes.push("", "Échanges, du plus ancien au plus récent", "");
  suite.forEach(function (x) { lignes.push(quand(x[0]) + "  " + x[1], x[2] || "", ""); });
  return lignes.join("\n");
}

function lirePdf(table, id) {
  var ligne = requete("select encode(pdf, 'base64') as pdf from " + table + " where document_id = " + Number(id))[0];
  return Utilities.newBlob(Utilities.base64Decode(ligne.pdf.replace(/\s/g, "")), "application/pdf");
}

function telecharger(f) {
  var reponse = UrlFetchApp.fetch(adresseSignee(f.cle, new Date()), { muteHttpExceptions: true });
  if (reponse.getResponseCode() !== 200) throw new Error("le stockage a répondu " + reponse.getResponseCode());
  var blob = reponse.getBlob();
  if (blob.getBytes().length !== f.taille) throw new Error("copie incomplète");
  return blob;
}

/** Adresse valable cinq minutes, signée selon la règle des stockages S3 (Signature Version 4). */
function adresseSignee(cle, date) {
  var hote = FICHIERS.adresse.replace(/^https:\/\//, "");
  var instant = date.toISOString().replace(/[-:]|\.\d{3}/g, "");
  var portee = [instant.slice(0, 8), "eu-central-1", "s3", "aws4_request"];
  var chemin = "/clients/" + encodeURIComponent(cle);
  var demande = "X-Amz-Algorithm=AWS4-HMAC-SHA256&X-Amz-Credential=" + encodeURIComponent(FICHIERS.cle + "/" + portee.join("/")) + "&X-Amz-Date=" + instant + "&X-Amz-Expires=300&X-Amz-SignedHeaders=host";
  var resumee = hexa(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, ["GET", chemin, demande, "host:" + hote, "", "host", "UNSIGNED-PAYLOAD"].join("\n")));
  var octets = function (texte) { return Utilities.newBlob(texte).getBytes(); };
  var secret = portee.reduce(function (k, morceau) { return Utilities.computeHmacSha256Signature(octets(morceau), k); }, octets("AWS4" + FICHIERS.secret));
  var signature = hexa(Utilities.computeHmacSha256Signature(octets(["AWS4-HMAC-SHA256", instant, portee.join("/"), resumee].join("\n")), secret));
  return "https://" + hote + chemin + "?" + demande + "&X-Amz-Signature=" + signature;
}

function hexa(octets) {
  return octets.map(function (o) { return ("0" + (o & 255).toString(16)).slice(-2); }).join("");
}

function dossier(parent, nom) {
  var trouves = parent.getFoldersByName(nom);
  return trouves.hasNext() ? trouves.next() : parent.createFolder(nom);
}
