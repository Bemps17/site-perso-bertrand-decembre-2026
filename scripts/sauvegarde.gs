/**
 * Sauvegarde du site dans Google Drive, chaque lundi matin : textes, réalisations, tarifs, demandes et images.
 *
 * Mode d'emploi : choisir « installer » dans la barre du haut, puis « Exécuter ». Une seule fois suffit.
 * En cas de panne, Google vous envoie un e-mail.
 *
 * Ce fichier tourne dans Google Apps Script. L'original est dans le dépôt : scripts/sauvegarde.gs.
 * L'accès ne permet que de lire, sans les comptes de l'administration.
 */
var BASE = "[ADRESSE DE LA BASE, COMPTE « sauvegarde »]";

var DOSSIER = "Sauvegardes du site";
var SEMAINES_GARDEES = 12;
// Tables sans intérêt pour une restauration, ou secrètes (comptes). Les anciennes versions (_…_v) sont aussi laissées.
var IGNOREES = ["cms.comptes", "cms.comptes_sessions", "cms.payload_kv", "cms.payload_locked_documents", "cms.payload_locked_documents_rels", "cms.payload_preferences", "cms.payload_preferences_rels"];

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

function dossier(parent, nom) {
  var trouves = parent.getFoldersByName(nom);
  return trouves.hasNext() ? trouves.next() : parent.createFolder(nom);
}
