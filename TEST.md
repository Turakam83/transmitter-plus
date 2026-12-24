# Transmitter+ 0.1.1

Version de développement pour Firefox, non signée. Le prototype dans prototype/ reste indépendant.

1. Ouvrir about:debugging#/runtime/this-firefox dans Firefox.
2. Choisir « Charger un module complémentaire temporaire » et sélectionner extension/manifest.json ou le ZIP contenant ce manifeste à sa racine.
3. Dans les réglages, indiquer l’adresse RPC de Transmission (par exemple https://nas.example/transmission/rpc). Le bouton Transmission déduit l’adresse de l’interface web du chemin RPC standard. Pour un autre chemin, renseigner l’adresse web personnalisée. En cas d’authentification HTTP, se connecter auparavant à Transmission dans Firefox. Certaines configurations peuvent nécessiter une nouvelle authentification.
4. Comparer les compteurs, les labels, les domaines des trackers et les ratios avec ceux du serveur. Utiliser uniquement un torrent de test pour les commandes. Le second clic dans les cinq secondes retire le torrent du serveur et conserve les données.
5. Le chargement temporaire prend fin au redémarrage de Firefox.

Cette version utilise le protocole RPC historique de Transmission avec prise en charge des labels. Elle ne comporte pas encore de menu contextuel pour les liens magnet. Les adresses de serveur restent dans le stockage local de Firefox.

Tests hors ligne avec Node.js 22 ou plus récent : `node tests/smoke.cjs`. Aucun accès à un serveur réel pendant ces tests.