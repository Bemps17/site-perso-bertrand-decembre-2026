---
name: Aube
description: Noir profond, verre et orange vif. Simple, efficace, pensé pour le pouce.
colors:
  nuit: "#07060D"
  ombre: "#0F0E13"
  aube: "#F97316"
  halo: "#FFBD8A"
  lune: "#F2EFF7"
  brume: "#D0CCDC"
typography:
  titre:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(min(2.75rem, 12vw), min(11.5vw, 13svh), 6.5rem)"
    fontWeight: 700
    lineHeight: 0.98
    letterSpacing: "-0.02em"
  titre-section:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "clamp(2.25rem, 5vw, 4rem)"
    fontWeight: 700
    lineHeight: 1.02
    letterSpacing: "-0.02em"
  texte:
    fontFamily: "Archivo, system-ui, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
rounded:
  bouton: "0.8125rem"
  panneau: "1.5rem"
components:
  bouton-plein:
    backgroundColor: "{colors.aube}"
    textColor: "{colors.nuit}"
    rounded: "{rounded.bouton}"
    height: "3.25rem"
  bouton-verre:
    textColor: "{colors.lune}"
    rounded: "{rounded.bouton}"
    height: "3.25rem"
---

# Design system « Aube »

**Partie 1** : les règles générales, valables pour tout projet, site ou application.
**Partie 2** : ce qui n'appartient qu'au site de Bertrand Fouquet.

Les styles sont dans `design-system.css` (`src/app/design-system.css` dans ce dépôt).

---

# Partie 1. Règles générales

## Reprendre ce design system ailleurs

1. Copier ce fichier et `design-system.css`.
2. Projet Tailwind 4 : `@import "./design-system.css";` juste après `@import "tailwindcss";`, puis déclarer la police Archivo sous `--police-archivo`. Autre projet : reprendre les valeurs de l'en-tête de ce fichier.
3. Pour une autre marque, changer d'abord les six couleurs. Les règles ne bougent pas.
4. Réécrire la partie 2 pour le nouveau projet.
5. Dire dans le `CLAUDE.md` du projet : « Interface : lire `docs/DESIGN_SYSTEM.md` ».

## L'esprit

Simple, efficace, pas trop chargé. Noir profond, panneaux en verre, un orange vif en relief, des rectangles aux coins souples. Jamais de bouton en gélule, jamais de panneau violet.

**Réutiliser avant de créer.** Un élément nouveau s'ajoute ici et dans la feuille de style, dans la même livraison.

## Couleurs

| Nom | Valeur | Usage |
|---|---|---|
| `nuit` | `#07060D` | fond, texte sur l'orange |
| `ombre` | `#0F0E13` | panneau plein, quand le verre est impossible |
| `aube` | `#F97316` | action principale, icônes qui illustrent |
| `halo` | `#FFBD8A` | contour de focus, message d'erreur |
| `lune` | `#F2EFF7` | texte |
| `brume` | `#D0CCDC` | texte secondaire |

**Mode clair** (`html[data-mode="clair"]`) : les mêmes noms, d'autres valeurs. `nuit` devient `#F3F7FC`, `ombre` blanc, `lune` `#14121C`, `brume` `#4C4A5A`, `aube` `#B0440A`, `halo` `#943807`. `white` et `black` s'échangent aussi.

- Écrire avec les noms, jamais avec une valeur : l'élément marche alors dans les deux modes.
- `encre` (`#07060D`) est le texte posé sur l'orange vif des boutons. Il ne change pas de mode.
- `zone-nuit` garde un morceau de page sombre dans les deux modes.
- Une photo sur fond noir se fond dans la page en sombre. En clair, elle garde son fond et ses bords arrondis.

- Aucune autre couleur, sauf dans le petit site de démonstration du premier écran. L'orange porte du texte sombre, jamais blanc.
- Contraste d'au moins 4,5 pour le texte et 3 pour les grands titres, mesuré à l'endroit le plus défavorable du fond.
- Une couleur ne porte jamais un sens toute seule : un mot ou une icône l'accompagne.

## Typographie

Une seule famille, **Archivo** : élargie et grasse pour les titres (`titre`, `titre-section`), largeur normale pour le texte.

- Un seul `titre` par écran.
- Lignes de 65 à 75 caractères au plus. Titres équilibrés sur leurs lignes.
- Tailles en `rem`, pour suivre le réglage de texte du téléphone.
- Pas d'étiquette en capitales au-dessus d'un titre, pas de texte en dégradé, pas de police à chasse fixe décorative.

## Boutons

| Classe | Usage |
|---|---|
| `bouton-plein` | l'action principale, orange. **Un seul à l'écran** |
| `bouton-verre` | l'action secondaire, même forme en verre |
| `coins-bouton` | l'arrondi des boutons, des champs et des choix |

- **Avancer à droite, revenir à gauche.** Le bouton principal tombe sous le pouce droit. S'il manque de place, il passe à la ligne et reste à droite.
- Le libellé dit ce qui va se passer : « Continuer », « Revenir », « Être rappelé ». Jamais « OK » ni « Valider » seul.
- Hauteur de 52 px, réaction visible sous le doigt.
- Une action qui supprime n'est jamais le bouton orange. Elle s'annule, ou demande confirmation.

## Icônes

[Lucide](https://lucide.dev), en un seul style de trait. Un seul fichier du projet importe la bibliothèque et donne à chaque icône un nom d'usage.

- **Une icône, un sens**, le même partout. Pas d'émoji.
- Toujours à côté d'un texte. Exceptions : fermer, précédent, suivant, qui portent un `aria-label`.
- Avant le texte, elle dit de quoi on parle. Après le texte, elle dit où l'on va (flèche, envoi).
- Orange quand elle illustre, couleur du texte dans un bouton.

| Taille | Où |
|---|---|
| 18 px | lien, libellé de champ |
| 20 px | bouton, liste |
| 24 px | onglet, choix |
| 28 à 40 px | titre d'une ligne, d'une étape, d'une offre |

## Navigation mobile

Quel contenant pour quel besoin ? Prendre le premier qui convient.

| Besoin | Contenant |
|---|---|
| Un endroit où l'on revient souvent | un onglet |
| Le détail de ce qu'on regarde | une page, avec un retour |
| Un choix rapide, sans quitter l'écran | un panneau en bas ou un menu |
| Une tâche courte à terminer | une fenêtre, avec une croix visible |
| Plusieurs étapes | une page dédiée, avec la progression |

**Site ou application ?** Un site vitrine a un menu en haut, que tout le monde connaît. Une application que l'on ouvre tous les jours a une barre d'onglets en bas.

**Le menu d'un site** (`entete`, `ilot`, `neon`, dans `src/app/navigation.css`) :

- Le logo, seul à gauche, ramène à l'accueil. Un îlot de verre au centre : contact à gauche, caméléon au milieu, trois points à droite. Les liens et l'interrupteur clair ou sombre s'y ajoutent quand ils tiennent (1 024 px).
- Il se retire quand on descend et revient dès qu'on remonte. En haut de page, il est toujours là.
- Le contact est en verre en haut de page. Il devient orange une fois la page entamée, si aucun autre bouton de contact n'est à l'écran.
- Les trois points portent les réglages (effets allégés, et clair ou sombre sur téléphone) et le blog, une enseigne bleue de même taille que les autres pages, un peu à l'écart. Sur ordinateur, ils ouvrent un petit panneau, sans les pages déjà dans la barre.
- Ouvert sur téléphone, il prend tout l'écran et montre toutes les destinations d'un coup, en haut. Il se ferme à la croix ou en le balayant sur le côté : la fenêtre suit le doigt. Un lien choisi brille pendant que les autres s'éteignent.
- Cinq liens au plus, sans deux chemins vers la même chose. Les mots disent à qui c'est : « Mes réalisations », pas « Projets ».

**La barre d'onglets d'une application** (`barre-onglets`, `onglet`) :

- De 3 à 5 onglets, un mot chacun, icône au-dessus du mot. Le mot est toujours visible.
- Le reste va derrière « Plus », avec trois points. Rien d'important ne se trouve seulement là.
- L'onglet en cours est éclairé et porte `aria-current`. L'ordre ne change jamais.
- Un onglet est un endroit. Une action peut occuper le centre à deux conditions : elle est la principale du produit, et elle a l'allure d'un bouton (`onglet-central`).
- La barre s'efface pendant une saisie, pour laisser la place au clavier.
- Elle respecte la zone du geste système (`env(safe-area-inset-bottom)`), et aucun contenu ne finit caché dessous.
- Pastille chiffrée seulement s'il y a quelque chose à traiter, jamais pour de la publicité.
- À partir de 768 px, elle devient un menu en haut ou sur le côté.

**Partout** :

- Toute page importante est à deux appuis au plus de l'accueil.
- Le bouton et le geste « Retour » du téléphone marchent toujours : ils ferment d'abord ce qui est ouvert.
- Un geste (glisser, appui long) est un raccourci. L'action existe aussi sous forme de bouton.
- Un seul niveau d'onglets par écran.

## Application installée

Pour une application Android ou une PWA, en plus du reste :

- Zones à toucher de 48 px, séparées de 8 px.
- Contenu jusqu'aux bords de l'écran, commandes à l'abri de l'encoche et des barres du système.
- Chaque écran prévoit ses quatre états : chargement, vide, erreur, hors ligne. L'écran vide dit quoi faire en premier.
- L'effet d'une action se voit à l'endroit touché, tout de suite.
- Une demande d'autorisation (notifications, appareil photo) arrive au moment où elle sert, avec sa raison.
- Une seule action flottante par écran, si une création domine vraiment.
- Application native : composants du système d'abord (Material sur Android, Apple sur iPhone), les couleurs par-dessus.

## Panneaux et fenêtres

- `verre` est réservé à ce qui flotte au-dessus de la page : barre, menu, fenêtre. Jamais pour une carte de contenu, jamais un verre dans un verre.
- Le verre se pose sur du texte qui défile : sa teinte reste assez dense pour que l'on lise dessus.
- Une fenêtre est un `<dialog>`, un menu un `popover` : la touche Échap et le retour du focus sont fournis par le navigateur.
- Le flou n'est jamais animé : le téléphone recalculerait tout à chaque image.
- Sans flou possible, ou si la personne demande moins de transparence, le panneau devient plein.

## Formulaires

- Demander le minimum. Plus de quatre champs : plusieurs étapes, avec la progression.
- Un choix parmi quelques-uns : de grandes lignes à toucher, icône et texte, la ligne choisie en clair.
- Libellé au-dessus du champ, aide en dessous. Jamais un libellé qui disparaît en écrivant.
- Le bon clavier pour chaque champ (téléphone, e-mail, nombre), et le remplissage automatique permis.
- Mot de passe : un œil dans chaque champ, coller permis, gestionnaire de mots de passe permis (`new-password`, `current-password`). Règle de longueur, sans majuscule ni symbole imposés, cochée en direct.
- Écran de connexion : calé en haut, jamais centré, pour que le clavier du téléphone ne couvre pas le champ. Les couleurs du remplissage automatique sont fixées.
- Code à usage unique : un seul champ (`one-time-code`, clavier numérique), envoyé au sixième chiffre, avec toujours une issue de secours.
- Erreur sous le champ, en `halo`, qui dit quoi corriger. Le champ fautif prend le focus.
- Une saisie n'est jamais perdue, même en cas de panne.

## Clavier et lecteur d'écran

- Le premier arrêt au clavier est « Aller au contenu » (`evitement`), visible seulement à ce moment.
- La main n'est jamais perdue : quand un élément disparaît, ce qui le remplace la prend. Un bouton occupé porte `aria-disabled`, pas `disabled`.
- Un envoi, une réussite, une erreur sont annoncés (`role="status"`, `role="alert"`).
- Un lien qui ouvre un nouvel onglet le dit, en `sr-only` si l'icône suffit à l'œil.
- Ce qui bouge seul s'arrête dès qu'on l'atteint, au clavier comme à la souris. « Effets allégés » coupe toute boucle sans fin.
- Un texte agrandi au double (200 %) ne perd aucun mot.

## Mise en page

- Conception à 390 px d'abord, puis 1440 px. Marges : 20 px, puis 48 px.
- **On empile au lieu de serrer.** Rien n'est coupé et rien ne déborde à 360 px avec un texte agrandi de 35 %.
- Plus d'espace au-dessus d'un titre qu'en dessous.
- Chaque section a sa forme : pas deux grilles de cartes à la suite, jamais de carte dans une carte.
- De vraies images du produit, jamais de remplissage.
- **Une image se touche.** Celle d’un site d’exemple ouvre la vraie page, avec « Ouvrir la page » écrit dessus. Sinon, dans une liste, elle ouvre la fiche ; dans la fiche, elle s'agrandit en plein écran, avec glissement d'une image à l'autre et grossissement au toucher.

## Mouvement

- Un seul grand moment par page. Le reste répond à un geste.
- Pas d'apparition en fondu sur chaque section.
- Tout reste lisible et utilisable avant la fin d'une animation.
- « Réduire les animations » est respecté partout.
- Une vidéo de démonstration est muette, courte, avec un bouton pause. Elle ne part seule que lorsqu'on la voit.

## Textes

- Français simple, phrases courtes, mots de tous les jours.
- Le même mot du début à la fin : le bouton « Envoyer » mène à « Envoyé ».
- Une erreur dit ce qui s'est passé et comment s'en sortir.

## Avant de livrer

1. Un seul bouton orange à l'écran, à chaque hauteur de page.
2. Aucune couleur, aucun arrondi, aucune icône hors de ce document.
3. Tout s'utilise au pouce droit, et au clavier.
4. Captures à 390 et 1440 px, contrôle à 360 px en grand texte.
5. Contrôle automatique : `.claude/skills/impeccable/scripts/impeccable detect <fichier ou adresse>`. Chaque alerte est corrigée ou expliquée.

---

# Partie 2. Le site de Bertrand Fouquet

L'univers, la scène 3D et l'administration sont dans `docs/DESIGN.md`.

## Où sont les éléments

| Élément | Fichier |
|---|---|
| Styles généraux | `src/app/design-system.css` |
| Styles propres au site (`voile`, `horizon`, `orbite`, `ecran`, `lever-etapes`, `fondu-portrait`, `fondu-photo`) | `src/app/globals.css` |
| Icônes : composant `Icone` | `src/components/ui/icone.tsx` |
| Bord du verre qui courbe le décor : `Refraction` | `src/components/ui/refraction.tsx` |
| Barre `Entete`, menu en néons `Menu` | `src/components/navigation`, styles dans `src/app/navigation.css` |
| Premier écran `Vitrine` | `src/components/sections/vitrine.tsx`, styles dans `src/app/arrivee.css` |
| Logo `Cameleon`, monogramme `Logo`, les deux ensemble `Signature` | `src/components/ui` |
| Clair ou sombre, caméléon, effets allégés | `src/lib/mode.ts` ; `InterrupteurMode` dans `src/components/ui`, `BoutonCameleon` et `Reglages` dans `src/components/navigation` |
| Fond de toutes les pages `Fond` (cosmos ou forêt), plaque de verre `plaque` | `src/scene/fond`, `src/app/fond.css` |
| Signature du pied de page `Signature`, animée par `Repas` | `src/components/ui/logo.tsx`, `src/components/ui/repas.tsx`, `src/components/ui/repas-scene.ts` (mouvement), `src/app/repas.css` |
| Portrait `Portrait` : touché, il s'agrandit ; les lunettes, où passe un reflet, le changent en vraie photo `PortraitReveil`. Nouvelle photo : relever les repères du visage | `src/components/ui/portrait.tsx`, `portrait-reveil.tsx`, `portrait-scene.ts` (mouvement), `portrait-reperes.ts`, `src/app/reveil.css`, textes dans `src/content/a-propos/reveil.ts` |
| Caméléon caché dans un vide de la page | `Cachette`, dans `src/components/ui` |
| Habillage du mode caméléon | `src/app/cameleon.css` |
| Place réservée au soleil couchant, vide de tout texte : `data-coucher` | `src/app/(site)/page.tsx`, lue par `src/scene/gestes.ts` |
| Pied de page `Pied` (`Remonter` en haut à droite, cadenas discret vers `/admin` après le dernier lien ; rester court, pour que le bouton de contact reste à l'écran tout en bas), gabarit `PageSimple`, pages légales | `src/components/page` |
| Galerie à faire glisser `Galerie`, vidéo muette `VideoDemo` | `src/components/realisations` |
| Choix d'un sujet `sujet`, texte d'un article `corps-article`, carte `Carte` | `src/app/blog.css`, `src/components/blog` |
| Libellés et liens de la navigation | `src/content/site.ts` |

## Choix du site

- **Rangée de métiers** (`.metiers`) : une seule ligne, qui glisse sous le doigt. Seul le bouton choisi montre son nom ; les autres le gardent pour les lecteurs d'écran.
- **Ordre d'une carte** : titre, image, description, lien, dès que tout s'empile. Sans le titre, une capture d'écran ne dit pas ce qu'elle montre. Image à côté du texte : l'ordre du HTML reste le même.
- **Cadre de réalisation** (`components/realisations/cadre.tsx`) : l'étiquette encadrée dit le statut du projet (pour un client, projet réel, démonstration, projet personnel). À reprendre partout où un projet est montré.
- Premier écran : « Bertrand Fouquet », « Caméléon du numérique », une phrase, puis la preuve : un petit site qui change selon le métier (`Vitrine`). Une flèche discrète invite à descendre, sans bouton de contact.
- Contrôler aussi en 300 px de large : Bertrand utilise un affichage agrandi.
- Menu du haut, pas de barre d'onglets : essayée le 23 décembre 2026, écartée par Bertrand, car elle prenait trop de place.
- Les pages « Sites web » et « Applis sur mesure » s'ouvrent depuis l'accueil. Le pied de page y mène aussi. Elles ne sont pas dans le menu, où elles faisaient doublon avec les réalisations.
- Une zone de contact porte `data-porte="…"`. Quand elle est à l'écran, l'en-tête retire son bouton orange : il n'y en a jamais deux.
- Le téléphone veut dire « être rappelé », le globe « site », le mobile « appli ».
- Une photo se fond dans le noir de la page, sans cadre. Une capture d'écran a un cadre fin.
- La scène 3D s'arrête derrière une fenêtre ouverte.

## Écarts assumés

| Alerte d'`impeccable` | Pourquoi c'est voulu |
|---|---|
| `oversized-h1` à l'accueil | le nom de Bertrand est le sujet du premier écran |
| `side-tab` dans `lever-etapes` | c'est la ligne qui relie les trois étapes, pas la bordure d'une carte |
| `low-contrast` sur `horizon` | l'outil compare le texte au point le plus vif du dégradé, situé sous le texte |

## Charte graphique

La page `/charte` montre ces règles à quelqu'un d'extérieur. Couleurs dans `src/content/charte/couleurs.json`, logos dans `public/charte/logos/`. Après un changement de couleur, de logo ou de ce fichier, refaire le dossier à télécharger avec `scripts/charte.py` (mode d'emploi en tête du script).
