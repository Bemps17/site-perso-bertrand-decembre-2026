import { COULEURS, type Besoin, type Couleur, type Style } from "@/content/generateur";
import { familleLibre, familles, type Famille } from "@/content/generateur/familles";

export type Demande = {
  activite: string;
  nom: string;
  ville: string;
  besoins: readonly Besoin[];
  style: Style;
  couleur?: Couleur;
  /** Un par ligne. Vide : ceux de la famille. */
  services: string;
};

const sansAccent = (t: string) => t.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase().replace(/[’']/g, " ");

/** Trouve la famille d'une activité écrite librement. Seuls les débuts de mots comptent : « bar » ne prend pas « tabard ». */
export function trouverFamille(activite: string): Famille {
  const texte = ` ${sansAccent(activite)} `;
  return familles.find((f) => f.mots.some((m) => texte.includes(` ${m}`) || texte.includes(`-${m}`))) ?? familleLibre;
}

/** « Le Mans » donne « au Mans », « Les Sables » donne « aux Sables ». */
export function dansLaVille(ville: string): string {
  const v = ville.trim();
  if (!v) return "";
  if (/^les\s/i.test(v)) return `aux ${v.slice(4)}`;
  if (/^le\s/i.test(v)) return `au ${v.slice(3)}`;
  return `à ${v}`;
}

/** Tout ce que le visiteur écrit passe par ici avant d'entrer dans la page. */
const sur = (t: string) => t.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const majuscule = (t: string) => t.charAt(0).toUpperCase() + t.slice(1);

const ACTION: Partial<Record<Besoin, string>> = { commande: "Commander", devis: "Demander un devis" };
/** Ailleurs, on prend rendez-vous. */
const ON_RESERVE = ["restaurant", "bateaux", "gite", "sport"];
const JOURS = ["Lundi", "Mardi", "Mercredi", "Jeudi", "Vendredi", "Samedi", "Dimanche"];

type Contexte = { famille: Famille; services: readonly (readonly [string, string])[]; ville: string; nom: string };

const section = (id: string, titre: string, contenu: string, genre = "") => `<section id="${id}"${genre && ` class="${genre}"`}><div class="large"><h2>${titre}</h2>${contenu}</div></section>`;

const SECTIONS: Record<Besoin, (c: Contexte) => string> = {
  "rendez-vous": ({ famille }) =>
    section("rendez-vous", "Choisissez votre moment", `<p class="intro">${famille.cle === "gite" ? "Une date, un nombre de nuits, et c’est réservé." : "Un jour, une heure, et c’est réservé."}</p><div class="agenda"${famille.cle === "gite" ? " data-nuits" : ""}><div class="jours" role="group" aria-label="Jour"></div><div class="heures" role="group" aria-label="${famille.cle === "gite" ? "Durée" : "Heure"}"></div><button class="bouton" data-valider disabled></button><p class="reponse" role="status"></p></div>`, "teinte"),
  devis: () =>
    section("devis", "Votre devis, sans vous déplacer", `<form class="formulaire"><label>Votre besoin<textarea rows="4" required></textarea></label><label>Votre téléphone<input type="tel" autocomplete="off" required></label><button class="bouton">Envoyer ma demande</button><p class="reponse" role="status"></p></form>`, "teinte cote"),
  commande: ({ services }) =>
    section("commande", "Commandez, passez chercher", `<ul class="panier">${services.map(([n]) => `<li><span>${sur(n)}</span><span class="compte"><button aria-label="Enlever : ${sur(n)}" data-pas="-1">−</button><output>0</output><button aria-label="Ajouter : ${sur(n)}" data-pas="1">+</button></span></li>`).join("")}</ul><button class="bouton" data-commander disabled>Votre panier est vide</button><p class="reponse" role="status"></p>`, "teinte"),
  prix: ({ services }) => section("prix", "Des prix clairs", `<ul class="tarifs">${services.map(([n]) => `<li><span>${sur(n)}</span><i></i><b>votre prix</b></li>`).join("")}</ul>`),
  // La première photo est déjà en haut de page.
  photos: ({ famille }) =>
    section("photos", "En images", `<ul class="galerie">${famille.photos.slice(1).map(([f, d]) => `<li><img src="${f}" alt="${d}" loading="lazy"></li>`).join("")}${Array.from({ length: Math.max(1, 4 - Math.max(1, famille.photos.length)) }, () => `<li class="vide"><span>Votre photo ici</span></li>`).join("")}</ul>`),
  horaires: ({ ville, nom }) =>
    section("horaires", "Quand et où", `<div class="deux"><table><caption>Horaires d’exemple</caption>${JOURS.map((j, i) => `<tr data-jour="${i}"><th scope="row">${j}</th><td>${i === 6 ? "Fermé" : i === 5 ? "9 h – 13 h" : "9 h – 18 h 30"}</td></tr>`).join("")}</table><address><b>${nom}</b><br>Votre adresse${ville && `<br>${ville}`}<br><span class="ouvert"></span></address></div>`),
  avis: () => section("avis", "Ce qu’en disent les clients", `<blockquote>Ici, les mots de vos clients.<footer>De vrais avis, avec leur accord</footer></blockquote>`, "centre"),
};

/** Ordre de lecture d'une page qui convainc : montrer, rassurer, puis faire agir. */
const ORDRE: readonly Besoin[] = ["photos", "prix", "commande", "avis", "rendez-vous", "devis", "horaires"];

/** Fabrique la page entière : HTML, CSS et JavaScript dans un seul fichier, sans bibliothèque. */
export function fabriquer(demande: Demande): string {
  const famille = trouverFamille(demande.activite);
  const activite = sur(majuscule(demande.activite.trim().slice(0, 60)));
  const nom = sur(demande.nom.trim().slice(0, 60)) || "Votre entreprise";
  const ville = sur(majuscule(demande.ville.trim().slice(0, 60)));
  const lieu = sur(dansLaVille(majuscule(demande.ville.trim().slice(0, 60))));
  const ecrits = demande.services.split("\n").map((s) => s.trim().slice(0, 80)).filter(Boolean).slice(0, 8);
  const services = ecrits.length > 0 ? ecrits.map((s) => famille.services.find(([n]) => n === s) ?? ([majuscule(s), ""] as const)) : famille.services;
  const presents = ORDRE.filter((b) => demande.besoins.includes(b));
  const action = (["commande", "rendez-vous", "devis"] as const).find((b) => presents.includes(b));
  const reserver = ON_RESERVE.includes(famille.cle) ? "Réserver" : "Prendre rendez-vous";
  const bouton = `<a class="bouton" href="#${action ?? "contact"}">${action === "rendez-vous" ? reserver : ((action && ACTION[action]) ?? "Nous joindre")}</a>`;
  const photo = famille.photos[0];
  const image = photo ? `<img src="${photo[0]}" alt="${photo[1]}">` : `<div class="motif" aria-hidden="true"><span>Votre plus belle photo</span></div>`;
  const metier = `${activite}${lieu && ` ${lieu}`}`;
  const contexte: Contexte = { famille, services, ville, nom };
  const liens = [["services", "Services"], ...presents.filter((b) => b !== action).map((b) => [b, { "rendez-vous": reserver, devis: "Devis", commande: "Commander", prix: "Prix", photos: "Photos", horaires: "Horaires", avis: "Avis" }[b]])];

  return `<!doctype html>
<html lang="fr" class="${demande.style}" style="--c:${demande.couleur ? COULEURS[demande.couleur] : famille.couleur}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>${nom}, ${metier}</title>
<style>${CSS}</style>
</head>
<body>
<header><div class="large"><a class="marque" href="#accueil">${nom}</a><nav aria-label="Navigation">${liens.map(([id, t]) => `<a href="#${id}">${t}</a>`).join("")}</nav>${bouton}</div></header>
<main>
<div class="arrivee" id="accueil"><div class="large"><div class="mots"><h1>${famille.titre || activite}</h1><p class="metier">${famille.titre ? metier : lieu || "Près de chez vous"}</p><p class="intro">${famille.intro}</p>${bouton}</div><div class="visuel">${image}</div></div></div>
${section("services", "Ce qu’on fait pour vous", `<ul class="services">${services.map(([n, t]) => `<li><h3>${sur(n)}</h3>${t && `<p>${t}</p>`}</li>`).join("")}</ul>`)}
${presents.map((b) => SECTIONS[b](contexte)).join("\n")}
<section id="contact" class="fin"><div class="large"><h2>Une question ?</h2><p class="intro">Le plus simple, c’est d’en parler.</p><p class="numero">Votre numéro ici</p></div></section>
</main>
<footer><div class="large"><p>${nom}${ville && `, ${ville}`}</p><p>Ébauche faite sur le site de Bertrand Fouquet. Textes et horaires d’exemple.${famille.photos.length > 0 ? " Photos d’illustration." : ""}</p></div></footer>
<script>${JS}</script>
</body>
</html>`;
}

const CSS = `
@font-face{font-family:Bricolage;src:url(/exemples/plombier/bricolage.woff2) format("woff2");font-weight:200 800;font-display:swap}
@font-face{font-family:Archivo;src:url(/exemples/affiche/archivo.woff2) format("woff2");font-weight:100 900;font-stretch:62% 125%;font-display:swap}
@font-face{font-family:DMSerif;src:url(/exemples/restaurant/dm-serif.woff2) format("woff2");font-display:swap}
:root{--fond:#fff;--fond2:color-mix(in oklab,var(--c) 8%,#fff);--encre:color-mix(in oklab,var(--c) 22%,#111);--doux:color-mix(in oklab,var(--c) 18%,#4a4a4a);--trait:color-mix(in oklab,var(--encre) 20%,transparent);--vif:var(--c);--sur-vif:#fff;--titre:Bricolage,system-ui,sans-serif;--graisse:800;--rayon:.625rem}
.chaleureux{--fond:#fffaf2;--fond2:color-mix(in oklab,var(--c) 11%,#fff6e8);--titre:DMSerif,Georgia,serif;--graisse:400;--rayon:.875rem}
.nuit{color-scheme:dark;--fond:#0d0e11;--fond2:color-mix(in oklab,var(--c) 16%,#121318);--encre:#f4f3f1;--doux:#c3c2c6;--trait:rgb(255 255 255/.2);--vif:color-mix(in oklab,var(--c) 45%,#fff);--sur-vif:#0d0e11;--titre:Archivo,system-ui,sans-serif;--rayon:0}
*{box-sizing:border-box;margin:0}
html{scroll-behavior:smooth;scroll-padding-top:5rem}
body{font:1.0625rem/1.55 Bricolage,system-ui,sans-serif;color:var(--encre);background:var(--fond);overflow-wrap:break-word}
h1,h2,h3{font-family:var(--titre);font-weight:var(--graisse);line-height:1.05;letter-spacing:-.02em;text-wrap:balance}
h1{font-size:clamp(2.75rem,8vw,5rem)}h2{font-size:clamp(2rem,5vw,3.25rem)}h3{font-size:1.375rem}
img{display:block;width:100%;height:100%;object-fit:cover}
ul{padding:0;list-style:none}a{color:inherit}
button,input,textarea{font:inherit;color:inherit}
:focus-visible{outline:3px solid var(--vif);outline-offset:3px}
.large{width:min(100% - 2.5rem,72rem);margin-inline:auto}
section{padding-block:clamp(3.5rem,8vw,6.5rem)}
.intro{margin-top:1rem;max-width:46ch;font-size:1.1875rem;color:var(--doux);text-wrap:pretty}
.teinte{background:var(--fond2)}
.bouton{display:inline-flex;align-items:center;justify-content:center;min-height:3.25rem;padding:.5rem 1.5rem;border:0;border-radius:var(--rayon);font-weight:700;text-align:center;text-decoration:none;color:var(--sur-vif);background:var(--vif);cursor:pointer}
.bouton:hover{filter:brightness(1.12)}.bouton:disabled{color:var(--doux);background:var(--trait);cursor:default;filter:none}
.reponse{margin-top:1rem;font-weight:700}
header{position:sticky;top:0;z-index:2;background:var(--fond);border-bottom:1px solid var(--trait)}
header .large{display:flex;align-items:center;justify-content:space-between;gap:1rem;min-height:4.5rem}
header .bouton{flex:none;min-height:2.75rem;padding-inline:1rem}
.marque{min-width:0;font-family:var(--titre);font-weight:var(--graisse);font-size:1.25rem;line-height:1.1;text-decoration:none}
nav{display:none;gap:1.5rem}nav a{padding-block:.75rem;text-decoration:none}nav a:hover{text-decoration:underline}
@media(width>=54rem){nav{display:flex}}
.metier{margin-top:1.25rem;font-size:1.25rem;font-weight:700;color:var(--vif)}
.mots .bouton{margin-top:2rem}
.motif{display:grid;place-items:center;width:100%;height:100%;min-height:18rem;color:var(--sur-vif);background:radial-gradient(circle at 25% 20%,color-mix(in oklab,var(--vif) 70%,#fff),transparent 55%),radial-gradient(circle at 80% 85%,color-mix(in oklab,var(--vif) 70%,#000),transparent 60%),var(--vif)}
.motif span{padding:.5rem 1rem;border:2px dashed;border-radius:var(--rayon);font-weight:700}

.clair .arrivee{padding-block:clamp(2rem,5vw,4.5rem);background:var(--fond2)}
.clair .arrivee .large{display:grid;gap:2rem}
.clair .visuel{aspect-ratio:4/3;border-radius:var(--rayon);overflow:hidden}
@media(width>=54rem){.clair .arrivee .large{grid-template-columns:1fr 1fr;gap:4rem;align-items:center}.clair .visuel{aspect-ratio:1}}

.chaleureux .arrivee .large{display:flex;flex-direction:column-reverse;width:100%}
.chaleureux .visuel{height:clamp(17rem,58vh,36rem)}
.chaleureux .mots{position:relative;width:min(100% - 2rem,44rem);margin:-5rem auto 0;padding:2rem 1.25rem;border-radius:var(--rayon);text-align:center;background:var(--fond)}
.chaleureux .intro{margin-inline:auto}
.chaleureux h2{text-align:center}

.nuit .arrivee{padding-top:clamp(2.5rem,7vw,5rem)}
.nuit h1{font-size:clamp(2.75rem,11vw,8rem);font-stretch:118%;line-height:.95}
.nuit h2,.nuit .marque{font-stretch:114%}
.nuit .visuel{height:clamp(16rem,55vh,34rem);margin-top:3rem;margin-inline:calc(50% - 50vw)}

.services{margin-top:2.5rem}.services p{margin-top:.375rem;color:var(--doux)}
.clair .services{display:grid;gap:1px;border:1px solid var(--trait);border-radius:var(--rayon);overflow:hidden;background:var(--trait)}
.clair .services li{padding:1.75rem;background:var(--fond)}
@media(width>=40rem){.clair .services{grid-template-columns:1fr 1fr}.clair .services li:last-child:nth-child(odd){grid-column:1/-1}}
.chaleureux .services{display:grid;gap:2.5rem;text-align:center}
.chaleureux .services h3{font-size:1.75rem;color:var(--vif)}
@media(width>=40rem){.chaleureux .services{grid-template-columns:1fr 1fr}.chaleureux .services li:last-child:nth-child(odd){grid-column:1/-1}}
.nuit .services li{display:grid;gap:.25rem 3rem;padding-block:1.5rem;border-top:1px solid var(--trait)}
.nuit .services h3{font-size:clamp(1.625rem,4vw,2.5rem)}
@media(width>=54rem){.nuit .services li{grid-template-columns:1fr 1fr;align-items:center}}

.galerie{display:grid;grid-auto-flow:column;grid-auto-columns:min(80%,26rem);gap:1rem;margin-top:2.5rem;overflow-x:auto;scroll-snap-type:x mandatory;padding-bottom:.5rem}
.galerie li{aspect-ratio:4/3;border-radius:var(--rayon);overflow:hidden;scroll-snap-align:start}
.vide{display:grid;place-items:center;border:2px dashed var(--trait);color:var(--doux)}
@media(width>=54rem){.galerie{grid-auto-columns:1fr}}

.tarifs,.panier{max-width:44rem;margin-top:2rem}.chaleureux :is(.tarifs,.panier,.agenda,.formulaire){margin-inline:auto}
.tarifs li{display:flex;align-items:baseline;gap:.75rem;padding-block:.875rem;font-size:1.1875rem}
.tarifs i{flex:1;min-width:1rem;border-bottom:2px dotted var(--trait)}.tarifs b{color:var(--vif)}
.panier{margin-bottom:1.5rem}.panier li>:first-child{min-width:0;hyphens:auto}.panier li{display:flex;align-items:center;justify-content:space-between;gap:1rem;padding-block:.75rem;border-bottom:1px solid var(--trait);font-size:1.1875rem;font-weight:600}
.compte{display:flex;flex:none;align-items:center;gap:.25rem}.compte output{min-width:1.75rem;text-align:center}
.compte button{width:3rem;height:3rem;border:1px solid var(--vif);border-radius:var(--rayon);font-size:1.375rem;background:none;cursor:pointer}
.chaleureux #commande .large{text-align:center}.chaleureux .panier{text-align:left}

.agenda{max-width:44rem;margin-top:1.75rem}.chaleureux #rendez-vous .intro{text-align:center}
.jours,.heures{display:flex;flex-wrap:wrap;gap:.5rem;margin-bottom:1.25rem}
.agenda [aria-pressed]{min-height:3rem;padding:.5rem 1rem;border:1px solid var(--trait);border-radius:var(--rayon);background:var(--fond);cursor:pointer}
.agenda [aria-pressed=true]{color:var(--sur-vif);border-color:var(--vif);background:var(--vif)}

.formulaire{display:grid;gap:1.125rem;max-width:36rem;margin-top:1.75rem}
.formulaire label{display:grid;gap:.375rem;font-weight:700}
:is(input,textarea){width:100%;min-height:3rem;padding:.75rem .875rem;border:1px solid var(--doux);border-radius:min(var(--rayon),.75rem);font-weight:400;background:var(--fond)}
@media(width>=54rem){.clair .cote .large,.nuit .cote .large{display:grid;grid-template-columns:1fr 1fr;gap:4rem}.cote .formulaire{margin-top:0}.chaleureux .cote .formulaire{margin-top:1.75rem}}

.deux{display:grid;gap:2rem;margin-top:2rem}@media(width>=48rem){.deux{grid-template-columns:1fr 1fr;gap:4rem}}
table{width:100%;border-collapse:collapse}caption{padding-bottom:.5rem;text-align:left;color:var(--doux)}
th,td{padding:.625rem .5rem;border-top:1px solid var(--trait);font-weight:400}th{text-align:left}td{text-align:right}
.jour :is(th,td){font-weight:800;background:var(--fond2)}
address{align-self:center;font-style:normal;font-size:1.25rem}.ouvert{font-weight:700;color:var(--vif)}
.centre{text-align:center}blockquote{margin:2rem auto 0;max-width:24ch;font-family:var(--titre);font-size:clamp(1.75rem,5vw,2.75rem);line-height:1.15}
blockquote footer{margin-top:1rem;padding:0;border:0;font:1rem Bricolage,system-ui,sans-serif}
.fin{text-align:center;color:#fff;background:var(--c)}.fin .intro{margin-inline:auto;color:#fff}
.numero{display:inline-block;margin-top:1.5rem;padding:.75rem 1.5rem;border:2px dashed;border-radius:var(--rayon);font-size:1.375rem;font-weight:700}
footer{padding-block:2rem;font-size:.9375rem;color:var(--doux);border-top:1px solid var(--trait)}
@media(prefers-reduced-motion:reduce){html{scroll-behavior:auto}}`;

/** Aucune donnée ne part : chaque réponse s'affiche sur place, et le dit. */
const JS = `
const q=(s,p=document)=>p.querySelector(s),qa=(s,p=document)=>[...p.querySelectorAll(s)];
document.addEventListener("click",e=>{const a=e.target.closest('a[href^="#"]');if(!a)return;e.preventDefault();q(a.getAttribute("href"))?.scrollIntoView()});
const fin=" (Exemple : rien n’est envoyé.)";
const agenda=q(".agenda");
if(agenda){
  let jour,heure;const nuits="nuits" in agenda.dataset,lien=nuits?", ":" à ";const valider=q("[data-valider]",agenda),reponse=q(".reponse",agenda);
  const maj=()=>{valider.disabled=!(jour&&heure);valider.textContent=jour&&heure?"Réserver "+jour+lien+heure:nuits?"Choisissez la durée":"Choisissez une heure";reponse.textContent=""};
  const ajouter=(zone,textes,choisir)=>textes.forEach((t,i)=>{const b=document.createElement("button");b.textContent=t;b.setAttribute("aria-pressed",String(!i&&zone==="jours"));b.onclick=()=>{qa("button",q("."+zone)).forEach(x=>x.setAttribute("aria-pressed",String(x===b)));choisir(t);maj()};q("."+zone).append(b)});
  const jours=[];for(let d=new Date();jours.length<5;){d.setDate(d.getDate()+1);if(d.getDay())jours.push(d.toLocaleDateString("fr-FR",{weekday:"long",day:"numeric",month:"short"}))}
  jour=jours[0];ajouter("jours",jours,t=>jour=t);ajouter("heures",nuits?["1 nuit","2 nuits","3 nuits","1 semaine"]:["9 h","10 h 30","12 h","14 h","16 h 30","18 h"],t=>heure=t);maj();
  valider.onclick=()=>reponse.textContent="C’est réservé, "+jour+lien+heure+"."+fin;
}
const formulaire=q("form");
if(formulaire)formulaire.onsubmit=e=>{e.preventDefault();q(".reponse",formulaire).textContent="Demande reçue. Vous aurez une réponse bientôt."+fin};
const panier=q(".panier");
if(panier){
  const b=q("[data-commander]"),r=q("#commande .reponse");
  panier.onclick=e=>{const pas=e.target.dataset?.pas;if(!pas)return;const o=q("output",e.target.parentNode);o.value=Math.min(99,Math.max(0,+o.value+ +pas));const n=qa("output",panier).reduce((s,x)=>s+ +x.value,0);b.disabled=!n;b.textContent=n?"Commander ("+n+")":"Votre panier est vide";r.textContent=""};
  b.onclick=()=>r.textContent="Commande notée. On vous prévient quand c’est prêt."+fin;
}
const m=new Date(),j=(m.getDay()+6)%7,ligne=q('[data-jour="'+j+'"]');
if(ligne){ligne.className="jour";const h=m.getHours()+m.getMinutes()/60;q(".ouvert").textContent=j<6&&h>=9&&h<(j===5?13:18.5)?"Ouvert en ce moment":"Fermé en ce moment"}
`;
