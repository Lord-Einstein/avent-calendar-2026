# Jour 12 — Le rover encapsulé

[← Retour au calendrier](../README.md) · [Voir l’énoncé sur codadvent.fr](https://codadvent.fr/?day=12)

[↗ Tester la page 404 en ligne](https://lord-einstein.github.io/avent-calendar-2026/Day_12/)

## Le défi

Construire une page 404, avec un composant indépendant ( **Web Component**)... je suis donc parti sur un rover(robot) comme élément réutilisable. Le but technique pour moi est de réunir son illustration, ses styles et son comportement dans un élément autonome, plutôt que de laisser sa logique dispersée dans toute la page.

La page 404 sert de scène à cette expérience : elle met le rover en contexte, mais le composant reste indépendant de la cinématique qui l’entoure.

## Langages et technologies

**TypeScript** pour le composant, ses animations et l’orchestration de la page ; **HTML** pour déclarer l’élément et les scènes ; **CSS** pour les phases et leurs transitions. Le rover est dessiné en **SVG**, et le champ d’étoiles de la chute en **Canvas 2D**.

## Comment la solution est construite

### 1. Un rover autonome

Dans [`typescript/src/rover-companion.ts`](typescript/src/rover-companion.ts), la classe `RoverCompanion` étend `HTMLElement`. Elle crée un **Shadow DOM** avec `attachShadow()`, puis y injecte le SVG et les styles importés séparément. `customElements.define()` enregistre ensuite la balise `<rover-companion>`.

Le composant contient le robot et son regard ; il ne décide pas du déroulement de la page. L’attribut `mood="greeting"`, par exemple, déclenche son animation de salut.

### 2. Un regard qui suit avec inertie

Le pointeur est d’abord converti des pixels de l’écran vers les coordonnées du `viewBox` SVG. Le mouvement de l’œil est limité pour rester dans la lentille.

Plutôt que de déplacer l’œil directement à chaque événement, le code rapproche progressivement une position courante d’une position cible avec `requestAnimationFrame()`. Le reflet suit avec un retard supplémentaire : cette petite inertie donne plus de profondeur au regard.

### 3. Une cinématique séparée du composant

La progression générale est orchestrée dans [`typescript/src/main.ts`](typescript/src/main.ts) :

`boot → signal-breakup → fall → impact → reveal → dialogue → choice`

Le CSS adapte l’apparence à la phase portée par `data-phase`. Le voile noir se fragmente, le 404 apparaît, puis le rover arrive avec un rebond. Le Canvas de [`typescript/src/fall-scene.ts`](typescript/src/fall-scene.ts) anime les étoiles et les traînées verticales ; il peut être démarré, mis en pause pendant l’impact ou arrêté sans être mêlé à la logique du rover.

Le message du rover s’écrit progressivement. Une fois terminé, le bouton « Faire un choix » ouvre les options : les boutons restent utilisables au clavier, Échap refuse l’aide, et la préférence de réduction des animations est prise en compte.

## Astuces et notions

Bien, je prends le relai pour cette partie qui est quand même le coeur de cet exercice... Voici personnellement les notions que j'ai retenu(ou revu) grâce à l'exercice d'aujourd'hui...

- **Déjà, un Web Component, c’est un élément HTML personnalisé avec sa propre logique.** Dans mon cas ici, `<rover-companion>` peut être placé dans la page sans devoir réécrire tout le robot.

- **Le principe du Shadow DOM (isoler les styles en internes).** C'est une sorte d'encapsulation; les styles généraux de la page n'agissent pas librement sur le composant, et ceux du composant n’encombrent pas non plus ceux de la page (voilà chacun s'occupe de ses oignons).

- **Séparer le composant de la cinématique simplifie le code.** Encore une fois le principe de la séparation de responsabilités... J'ai voulu faire toute une scène autour de la page 404 et donc il convenait de ne pas tout faire d'un coup dans le même fichier (même si j'avoue qu'au départ j'ai écris tout d'un bloc avant de découper et d'enrichir les scènes ^^ ).

Donc pour résumer un peu la découpe... le petit robot gère son apparence et son regard depuis le fichier `rover-companion.ts` ; puis `main.ts` gère les phases et les choix ; et enfin `FallScene` dessine la scéne de chute.

## À retenir

L’encapsulation est le cœur du défi : le rover est un composant autonome grâce au Custom Element et au Shadow DOM. La 404, la chute et les choix sont une expérience construite autour de lui, dans des modules distincts. On peut ainsi faire évoluer les effets visuels sans transformer le composant en page entière.
