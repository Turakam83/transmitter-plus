# Historique / Changelog

## 0.4.2

La fenêtre principale construit les éléments de l’interface directement et affiche les données de Transmission sous forme de texte. Firefox pour ordinateur, version 140 ou ultérieure.

The popup builds DOM elements directly and renders Transmission data as text. Desktop Firefox 140 or newer.

## 0.4.1 · Test

Les menus des labels et des trackers reprennent le style du menu de tri. Les listes longues défilent et les touches fléchées permettent de naviguer. Échap ferme le menu sans changer le filtre.

Label and tracker menus now match the sort menu. Long lists scroll, arrow keys move between options and Escape closes the menu without changing the filter.

## 0.4.0 · Test

- Rendu limité aux lignes visibles et voisines, optimisation des tris et couleurs.
- Détection du RPC historique et de JSON-RPC 2.0 par une lecture, reconnexion progressive et protection contre les changements de compte.
- Exclusion des cookies, identifiant Firefox fixe, déclaration des données et Firefox 140 minimum.
- Documentation bilingue, tests de charge, guide de publication et modèles de tickets.

Windowed rendering, protocol negotiation, reconnect backoff, account checks, Firefox data declarations, bilingual documentation and offline tests. See [upgrade notes](INSTALL.md).

## 0.3.0

Réglages en cinq rubriques, choix automatique ou manuel de la langue, cinq langues, deux thèmes et courbes de débit sur cinq minutes.

Five settings panels, five languages, themes and five-minute transfer graphs.

## 0.2.x

Ajout par menu contextuel, choix du dossier, badges +1 et +0, suppression optionnelle des données, filtres, tris, couleurs et alertes des trackers.

Link handling, folder selection, badge feedback, optional file removal, filters, sorting, colors and tracker warnings.

## 0.1.x

Premières versions de test pour Firefox avec connexion à Transmission et suivi des torrents.

Initial Firefox test builds with Transmission connection and torrent monitoring.
