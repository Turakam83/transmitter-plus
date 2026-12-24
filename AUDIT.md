# Transmitter+ 0.4.0 | Rapport de vérification

## Périmètre

Relecture du code, tests hors ligne et mesures sur données synthétiques. Aucun accès à un NAS, à un compte utilisateur ou à de vrais téléchargements. Ce rapport ne vaut pas validation par Mozilla.

## Charge

Médianes de trois chargements par taille dans Node.js 24.14.1, avec un label et un tracker par torrent. Même générateur pour les deux versions. Temps de lecture des données simulées, normalisation, traitement des préférences et production du HTML. Variation du tas JavaScript après ramasse-miettes, hors navigateur, réseau, serveur, rendu visuel et mise en page. Les statistiques du badge et le calcul des alertes sont simulés. Le jeu utilise le format RPC historique.

| Torrents | 0.3.0 (ms) | 0.4.0 (ms) | 0.3.0 (Mio) | 0.4.0 (Mio) |
| ---: | ---: | ---: | ---: | ---: |
| 100 | 7,5 | 0,9 | 0,31 | 0,19 |
| 1 000 | 50,0 | 6,3 | 2,95 | 0,77 |
| 5 000 | 254,2 | 22,7 | 14,79 | 3,63 |
| 10 000 | 550,1 | 43,3 | 29,55 | 7,18 |

À 10 000 torrents, le HTML produit passe de 12 461 676 à 19 922 octets pour une zone de 310 px. La liste prépare 16 lignes et réserve la hauteur des autres. Les tris, les filtres et la récupération RPC portent encore sur la liste complète. De nombreux trackers ou domaines distincts peuvent augmenter le coût.

Reproduction à la racine du dépôt avec `node --expose-gc tests/bench.cjs`. Ajouter le chemin du répertoire extension de la [0.3.0](https://github.com/Turakam83/transmitter-plus/tree/f9362560a3c800239db6ee744aaa3a08b66002a9/extension) pour la référence.

## Sécurité et comportement

- Contrôle du serveur, du compte et de la préférence de suppression. Cible unique par hash. Deux clics dans les cinq secondes, conservation des fichiers par défaut. Les écritures ne sont pas répétées après une perte de réponse. Seul un défi de session HTTP 409 permet un nouvel envoi, une fois.
- Identifiants sur HTTPS uniquement. Pas de cookies ni de redirections RPC. Clé et secret mémorisé partagent le profil. Risques résiduels et données locales détaillés dans [PRIVACY.md](PRIVACY.md).
- Permissions permanentes limitées au stockage, alarmes et menu contextuel. Hôte demandé à la configuration. Les anciennes autorisations peuvent rester accordées. Scripts locaux, valeurs numériques normalisées, texte échappé et messages bruts des trackers écartés.
- Badge chaque minute, sondage des alertes toutes les quinze minutes si activées. Liste et débits toutes les dix secondes lorsque la fenêtre est visible et libre. Après échec, nouvelle tentative après environ 10, 20, 40 puis 60 secondes. La lecture initiale du protocole est partagée entre les pages. Les courbes couvrent cinq minutes en mémoire.
- Sept suites fonctionnelles hors ligne réussies. Authentification, erreurs 401 et 409, stockage, alertes, ajouts et doublons, préférences, protocoles, changement de compte, défilement et tri inversé. Contrôle du catalogue de cinq langues, du choix automatique et des identifiants HTML. L’ancienne adresse web personnalisée reste lisible si les données sont accessibles.

## Contrôles encore ouverts

- Vérifier sur Firefox réel le consentement, les permissions, le stockage après mise à jour et l’affichage dans les cinq langues, dont noms longs, zoom et clavier. La capture sans interface n’a pas abouti.
- Tester sur des instances isolées de Transmission 3, 4.0 et 4.1 avec et sans authentification. Les tests simulent les formats de réponse et les coupures. Ils ne certifient aucune version de serveur.
- Lancer web-ext lint et le validateur Mozilla avant diffusion. L’outil web-ext était indisponible. Confirmer les catégories de données déclarées selon les critères Mozilla. Aucune soumission réalisée.

Références : [RPC Transmission](https://github.com/transmission/transmission/blob/main/docs/rpc-spec.md) · [Consentement Firefox](https://extensionworkshop.com/documentation/develop/firefox-builtin-data-consent/) · [Politiques Mozilla](https://extensionworkshop.com/documentation/publish/add-on-policies/).
