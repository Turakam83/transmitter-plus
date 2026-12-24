# Transmitter+ 0.4.0

Version de développement pour Firefox, non signée. Le prototype dans prototype/ reste indépendant.

1. Ouvrir about:debugging#/runtime/this-firefox dans Firefox.
2. Choisir « Charger un module complémentaire temporaire » et sélectionner extension/manifest.json ou le ZIP contenant ce manifeste à sa racine.
3. Cliquer sur la roue dentée en haut à droite, après le bouton de thème. Dans les réglages, indiquer l’URL du serveur (par exemple https://nas.example/transmission/), le nom d’utilisateur et le mot de passe Transmission si nécessaire. Choisir « Tester et enregistrer ». Le client utilise HTTP Basic sur HTTPS. Le raccourci web est indépendant et peut demander une authentification distincte.
   Les identifiants sont facultatifs. Le mot de passe reste en mémoire ou, si demandé, est conservé chiffré avec sa clé dans le profil Firefox. Ce mécanisme ne protège pas contre un accès au profil complet. Pour retirer les identifiants sans connexion, effacer les données de l’extension.
   Vérifier le bandeau vert avec le nombre de torrents actifs. Modifier un champ pour masquer le résultat précédent.
4. Comparer les compteurs, les labels, les domaines des trackers et les ratios avec ceux du serveur. Utiliser uniquement un torrent de test pour les commandes. Le second clic dans les cinq secondes retire le torrent du serveur. Par défaut, les fichiers restent sur le serveur. L’option de suppression des fichiers est propre au serveur et au compte. Pour vérifier ce mode, utiliser le test simulé tests/smoke.cjs.
5. Vérifier qu’un domaine unique reste en texte simple. Survoler un domaine avec la mention +1 ou plus, puis cliquer pour garder la liste ouverte. La refermer avec Échap ou un second clic.
6. Le chargement temporaire prend fin au redémarrage de Firefox.

Tester séparément un serveur historique avec labels et un serveur JSON-RPC 2.0. Le menu « Ajouter à Transmission » transmet le lien magnet ou l’URL directe du fichier torrent au serveur, sans les cookies du navigateur. Les sites nécessitant une session web peuvent donc refuser le téléchargement. La case de choix du dossier est désactivée par défaut. Utiliser un chemin visible par Transmission. Les couleurs, filtres et tris sont mémorisés localement par adresse du serveur, sans conserver le texte de recherche. Les adresses de serveur restent dans le stockage local de Firefox.

Tests hors ligne avec Node.js 22 ou plus récent : `node tests/smoke.cjs` et `node tests/auth.cjs`, puis `node tests/features.cjs`. Aucun accès à un serveur réel pendant ces tests.

### Avertissements de tracker

Activés par défaut. Exécuter `node tests/warnings.cjs`. Vérifier le survol et le clic du triangle, puis désactiver la case dans les réglages. Les contrôles utilisent les statistiques de Transmission lors du rafraîchissement de la liste et toutes les 15 minutes en arrière-plan. Aucun contact direct avec les trackers. Les observations sont en mémoire et repartent à zéro après un redémarrage ou une interruption de plus de 30 minutes. Les refus explicites reconnus sur les trackers principaux sont signalés en rouge. L’orange nécessite trois heures de pannes réseau observées sur tous les trackers, avec des tentatives récentes.

### Tri et filtres

Cliquer sur le libellé pour inverser le tri, ou sur le chevron pour changer de critère. Sélectionner à nouveau le critère actif inverse également le tri. Vérifier la restauration après réouverture et le retour à « Plus récents » après réinitialisation de la recherche, des deux filtres et de l’onglet.

### Retour visuel après ajout

Exécuter `node tests/feedback.cjs`. Après confirmation par Transmission, vérifier le badge vert +1 pendant trois secondes puis le retour du compteur. Un doublon affiche le badge bleu +0. L’icône de Transmitter+ reste identique dans les deux cas. Vérifier également deux ajouts rapprochés et la validation du dossier.

Le rappel rouge reste visible dans les réglages quand la suppression des fichiers est activée. Dans la fenêtre principale, le premier clic sur la corbeille affiche un avertissement jusqu’à confirmation, annulation ou expiration des cinq secondes.

### Réglages et débits

Tester les cinq rubriques et les deux thèmes. La langue du navigateur est sélectionnée par défaut, avec l’anglais comme langue de repli. Essayer aussi une langue manuelle et rouvrir le menu contextuel. Les courbes couvrent les cinq dernières minutes et utilisent les relevés de session en mémoire. Aucun historique ne survit à la fermeture de Firefox. Exécuter également `node tests/settings.cjs`.

### Vérifications 0.4.0

Exécuter tous les fichiers tests/*.cjs avec Node.js 22 ou supérieur, avec l’option --expose-gc pour bench.cjs. Les scénarios sont simulés. Pour la validation visuelle, contrôler les cinq langues dans les deux thèmes, les noms longs, le bas de liste après inversion du tri, les infobulles et la navigation clavier. Tester la coupure du réseau et le retour du serveur. Contrôler le passage depuis un ancien profil temporaire. Ne jamais utiliser de données sensibles dans les captures.
