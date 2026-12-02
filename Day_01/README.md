# Jour 1 — Le message sous la surface

[← Retour au calendrier](../README.md) · [Voir l’énoncé sur codadvent.fr](https://codadvent.fr/?day=1)

## Le défi

Une feuille contient une suite de groupes de `0` et de `1`. Chaque groupe représente un octet ; il faut convertir ces octets en caractères pour révéler le message caché.

## Langage utilisé

**TypeScript**, avec les API natives de Node.js pour lire le fichier et décoder les octets.

## Démarche

La solution dans [`typescript/src/main.ts`](typescript/src/main.ts) suit ces étapes :

1. Chercher le fichier `message` dans le dossier du jour.
2. Séparer son contenu en groupes binaires avec les espaces comme séparateurs.
3. Convertir chaque groupe en nombre en base 2 (`parseInt(groupe, 2)`).
4. Construire un `Uint8Array` à partir des nombres, puis décoder les octets avec `TextDecoder("utf-8")`.

Le message obtenu commence par « Cher·e ami·e, » et révèle le contexte de l’aventure de cette année.

## Astuces et notions à retenir

- **Un groupe de 8 bits forme un octet.** `parseInt(..., 2)` interprète une chaîne en base 2 ; il ne décode pas directement du texte.
- **Garder les octets ensemble avant de décoder.** Le message est en UTF-8 : une lettre accentuée peut occuper plusieurs octets. Les convertir séparément en caractères donne un résultat incorrect.
- **Nettoyer et découper l’entrée avec soin.** `trim()` enlève les espaces aux extrémités et `split(/\s+/)` tolère plusieurs espaces ou retours à la ligne entre les groupes.
- **Vérifier la représentation attendue.** L’énoncé évoque la table ASCII, mais les caractères accentués du message nécessitent un décodage UTF-8.

## À retenir

Une chaîne binaire n’est qu’une représentation de données. Pour retrouver le texte, il faut connaître la taille des groupes et l’encodage utilisé : ici, des octets de 8 bits décodés en UTF-8.
