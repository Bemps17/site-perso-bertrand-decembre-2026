# Direction artistique

## Pourquoi la version de novembre fait « jouet »

Constats faits sur la page d'accueil, à 390 et 1440 px :

- Le soleil et les planètes sont des billes aux couleurs vives, chacune d'une teinte différente, sans lumière commune.
- Le premier écran explique un système solaire au lieu de montrer un travail.
- La métaphore est partout : « Poste de commandement », « Modules », « Missions », « Séquence de lancement », compte à rebours, coins de visée sur chaque carte.
- Toutes les sections se ressemblent : petite étiquette en capitales, titre, grille de cartes identiques.
- Trois des quatre réalisations affichent une initiale sur un dégradé à la place d'une capture.

À garder : l'orange du logo, la nuit violette, l'idée que tout tourne autour du site du client, le ton simple des textes.

## Principe

**Du cinéma spatial, pas du dessin animé.** Une seule source de lumière, des matières crédibles, beaucoup de noir, peu d'objets. L'espace est le décor ; le travail de Bertrand est le sujet.

## Piste recommandée : « Lever de soleil »

Un plan continu en orbite. Au chargement, le bord d'une planète dans le noir. Le soleil passe l'horizon, l'atmosphère s'allume et le titre apparaît. Le doigt ou la souris déplace la lumière.

| Défilement | Scène |
|---|---|
| Premier écran | l'aube sur l'horizon, la lumière suit le geste |
| Réalisations | des écrans flottent en orbite, éclairés par le même soleil, avec de vraies captures |
| Offres et déroulé | la scène s'efface, fond calme, lecture d'abord |
| Être rappelé | retour au-dessus de la côte atlantique de nuit, une lumière à La Rochelle |

L'orange du logo devient la couleur de l'aube : il a une raison d'être là. Cette scène se fabrique surtout avec des shaders, donc peu de fichiers à télécharger, ce qui la rend jouable sur téléphone.

## Deux autres pistes

- **« Atelier en orbite »** : un écran de verre s'assemble pièce par pièce et devient un site. Montre le métier, reprend l'idée notée en novembre. Risque : plus lourd, et déjà vu chez les éditeurs de logiciels.
- **« Constellation »** : des points de lumière se relient et dessinent les projets. Très léger. Risque : le champ de particules est un effet courant.

Le lot 1.2 prototype les deux premières, à l'adresse `/prototypes`. Bertrand choisit sur son téléphone, pas sur description. Le 23 décembre 2026, il a aimé du socle son côté « simple et efficace et pas trop chargé » : la scène finale reste dans cet esprit.

## Couleurs de départ

| Rôle | Valeur | Usage |
|---|---|---|
| Nuit | `#07060D` | fond |
| Ombre violette | `#17112A` | surfaces |
| Aube | `#F97316` | action principale et lumière, rien d'autre |
| Halo | `#FFC38A` | bord lumineux dans la 3D |
| Lune | `#F2EFF7` | texte |
| Brume | `#A6A1B5` | texte secondaire |

L'orange porte du texte sombre, pas blanc. Contraste AA partout, à vérifier sur la scène réelle.

## Typographie

Deux familles au plus. Le titre porte la personnalité : grand, serré, peu de mots. Le lot 1.1 propose une seule famille, **Archivo** : élargie et grasse pour les titres (classe `titre`), largeur normale pour le texte. Un seul fichier de 90 Ko, hébergé avec le site. Space Grotesk et Inter, utilisées en novembre, sont trop répandues. Pas de police à chasse fixe décorative, pas d'étiquette en capitales au-dessus des titres.

## Mise en page

- Conception à 390 px d'abord, puis 1440 px.
- Chaque section a sa forme. Pas deux grilles de cartes à la suite.
- Les vraies captures dominent, jamais d'image de remplissage.
- Zones tactiles d'au moins 44 px. La barre d'action mobile ne couvre aucun texte.

## Mouvement

- **Un seul grand moment**, l'aube du premier écran. Le reste accompagne une action ou le défilement.
- Pas d'apparition en fondu sur chaque section.
- Le titre et les boutons sont lisibles et cliquables tout de suite, avant la fin de l'animation.
- Le défilement reste naturel : au plus une séquence épinglée par page.
- Mouvement réduit : image fixe de l'aube déjà levée, aussi soignée que l'animation.
- Vidéos : muettes, moins de 8 secondes, avec image d'attente, chargées à l'approche. Une boucle de plus de 5 secondes a un bouton pause.

## Administration

L'écran où Bertrand gère son site doit donner envie d'y aller, surtout au téléphone. Il reprend les couleurs et la typographie du site, sans la 3D : ici on travaille.

- Le tableau de bord ouvre sur l'utile : nouvelles demandes de contact, puis « Ajouter une réalisation » et « Modifier un texte ».
- Des mots français du quotidien dans le menu : Demandes, Réalisations, Textes, Tarifs, Images.
- Champs regroupés par ce que le visiteur verra, réglages rares repliés.
- Aperçu de la page à côté du formulaire sur ordinateur, à un geste sur téléphone.
- Un seul bouton plein par écran : Publier.
- Thèmes clair et sombre lisibles tous les deux.

## Contrôle avant livraison

1. Sans le logo, reconnaît-on ce site parmi dix portfolios spatiaux ?
2. Un artisan comprend-il l'offre en cinq secondes, sans toucher à rien ?
3. Peut-on retirer un effet sans rien perdre ? Alors le retirer.
4. La version sans 3D est-elle belle elle aussi ?
