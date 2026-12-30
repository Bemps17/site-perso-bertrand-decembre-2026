# Direction artistique

L'esprit du site : la scène, le mouvement, l'administration. Les éléments à réutiliser (couleurs, boutons, icônes, navigation, formulaires) sont dans [DESIGN_SYSTEM.md](DESIGN_SYSTEM.md).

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

## Direction choisie : « Lever de soleil »

Un plan continu en orbite. Au chargement, le bord d'une planète dans le noir. Le soleil passe l'horizon, l'atmosphère s'allume et le titre apparaît. Le doigt ou la souris déplace la lumière.

| Défilement | Scène |
|---|---|
| Premier écran | l'aube sur l'horizon, la lumière suit le geste, le bas prend la couleur du métier montré |
| Réalisations | des écrans flottent en orbite, éclairés par le même soleil, avec de vraies captures |
| Offres et déroulé | la scène s'efface, fond calme, lecture d'abord |
| Être rappelé | retour au-dessus de la côte atlantique de nuit, une lumière à La Rochelle |

L'orange du logo devient la couleur de l'aube : il a une raison d'être là. Cette scène se fabrique surtout avec des shaders, donc peu de fichiers à télécharger, ce qui la rend jouable sur téléphone.

**En mode clair**, le même lieu en plein jour : une mer de nuages et la lune pâle qui se lève.

**Le ciel du fond**, derrière toutes les pages : système solaire, planètes, galaxies, étoiles, et une fusée qui décolle de temps en temps. Il est dessiné à 40 % de la taille de l'écran puis agrandi : c'est ce qui le rend flou, sans calcul en plus. Trente images par seconde au plus, rien quand une fenêtre ou la scène de l'arrivée le couvre, une image immobile en effets allégés. Sa clarté est plafonnée dans le shader pour que tout texte posé dessus reste lisible (4,5 pour 1).

**Le mode caméléon**, une surprise : tout le site passe en Amazonie. Sur l'arrivée, la peau de l'animal se pose écaille par écaille, avec son œil à la place du soleil. Plus bas et sur les autres pages, une forêt en 3D où l'on s'enfonce en descendant , avec de vrais animaux dans les branches : aras, toucan, boa, araignée, papillon. Les écailles restent sur l'arrivée et s'effacent en douceur vers la forêt. En sombre, la nuit et ses lucioles ; en clair, le jour. Aucun élément du cosmos n'y reste.

**Le fond cosmos**, derrière toutes les pages : de vraies photos, jamais de dessin d'astre. Le ciel est loin et bouge à peine. Les astres sont sur un seul plan, l'un après l'autre : ils ne se croisent pas. Ils s'effacent là où la scène du soleil est visible. Les grandes zones claires sont plafonnées pour que les textes se lisent. Avant d'ajouter une image : vérifier sa licence et compléter les crédits dans `src/content/legal/index.ts`.

L'astre ne passe jamais derrière un texte : il se lève entre les textes et le petit site sur téléphone, au bout du titre sur ordinateur. Aucun voile sombre ne se voit sous les textes. Sur ordinateur, toute l'arrivée tient dans l'écran, soleil et flèche compris, dès 650 px de haut. La couleur du métier ne touche que le bas de l'écran.

Bertrand a choisi cette piste le 23 décembre 2026, après l'avoir comparée sur prototype à « Atelier en orbite » (un site en verre qui s'assemble dans l'espace). Il a aussi aimé du socle son côté « simple et efficace et pas trop chargé » : garder cet esprit.

## Mouvement

- **Un seul grand moment**, l'aube du premier écran. Le reste accompagne une action ou le défilement.
- Pas d'apparition en fondu sur chaque section.
- Le titre et les boutons sont lisibles et cliquables tout de suite, avant la fin de l'animation.
- Le défilement reste naturel : au plus une séquence épinglée par page.
- Mouvement réduit : image fixe de l'aube déjà levée, aussi soignée que l'animation.
- Vidéos : muettes, moins de 8 secondes, avec image d'attente, chargées à l'approche. Une boucle de plus de 5 secondes a un bouton pause.

## Le caméléon

Animal totem du site (`Cameleon`, `src/components/ui/cameleon.tsx`). Dans la barre, l'œil s'ouvre d'abord, puis la patte, le dos et tout l'animal. En pied de page, il est perché sur le BF (`Signature`).

## Administration

L'écran où Bertrand gère son site doit donner envie d'y aller, surtout au téléphone. Il reprend les couleurs et la typographie du site, sans la 3D : ici on travaille.

- Le tableau de bord ouvre sur l'utile : nouvelles demandes de contact, puis « Ajouter une réalisation » et « Modifier un texte ».
- Des mots français du quotidien dans le menu : Demandes, Réalisations, Textes, Tarifs, Images.
- Champs regroupés par ce que le visiteur verra, réglages rares repliés.
- Aperçu de la page à un geste, brouillon compris.
- Un seul bouton plein par écran : Publier.
- Thème sombre, comme le site. Sur téléphone, les onglets sont en bas, sous le pouce.
- L'habillage passe par les variables, les styles et les emplacements prévus par Payload.

## Contrôle avant livraison

1. Sans le logo, reconnaît-on ce site parmi dix portfolios spatiaux ?
2. Un artisan comprend-il l'offre en cinq secondes, sans toucher à rien ?
3. Peut-on retirer un effet sans rien perdre ? Alors le retirer.
4. La version sans 3D est-elle belle elle aussi ?
