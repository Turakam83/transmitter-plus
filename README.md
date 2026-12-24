# Transmitter+

**Firefox · Transmission · 0.4.0** | [English](#english) | [Installation](INSTALL.md) | [Confidentialité / Privacy](PRIVACY.md)

## Français

Retrouvez vos torrents depuis la barre d’outils de Firefox, même si Transmission tourne sur un NAS. Transmitter+ se connecte directement au serveur RPC. Aucune interface web supplémentaire n’est nécessaire.

**Version de test non signée.** Firefox pour ordinateur 140 ou plus récent. Chargez le manifeste temporairement dans [about:debugging](https://extensionworkshop.com/documentation/develop/temporary-installation-in-firefox/), puis ouvrez la roue dentée et choisissez **Tester et enregistrer**. [Guide détaillé](INSTALL.md)

- Le badge affiche le nombre de torrents actifs communiqué par Transmission. Les courbes indiquent les débits des cinq dernières minutes.
- La liste affiche les labels colorés, le ratio, la progression et les domaines des trackers. Survolez un nom tronqué ou un domaine suivi de +1 pour voir la suite.
- Recherchez, filtrez et inversez le tri en cliquant sur son libellé. Le bouton de réinitialisation efface aussi la recherche.
- Ajoutez un lien magnet ou une URL de fichier torrent par clic droit. Le badge vert +1 confirme l’ajout. Le bleu +0 signale un doublon.
- Mettez en pause, reprenez ou retirez un torrent. Deux clics sur la corbeille dans les cinq secondes sont nécessaires. **Les fichiers sont conservés par défaut.**
- Choisissez le thème, les couleurs des labels et la langue. Le réglage automatique suit Firefox parmi le français, l’anglais, l’espagnol, l’allemand et l’italien, avec repli sur l’anglais.

## English

Manage torrents on your Transmission server directly from the Firefox toolbar. No additional web interface is required.

**Unsigned test build for desktop Firefox 140 or newer.** Load the manifest temporarily, open the settings gear and test your connection. [Setup instructions](INSTALL.md#english)

- Check the active torrent count, five-minute speed graphs, progress, labels, share ratios and tracker domains. Hover over truncated names or multi-domain trackers for details.
- Search, filter and click the current sort label to reverse it. Filters and sorting persist per server.
- Right-click a magnet link or direct torrent URL. A green +1 confirms an addition. A blue +0 indicates a duplicate.
- Pause, resume or remove torrents. Click the bin twice within five seconds to confirm. **Files are kept by default.**
- Customize label colors and theme. Language follows Firefox by default, with French, English, Spanish, German and Italian available. Unsupported languages fall back to English.

## Project

[Changes](CHANGELOG.md) · [Audit](AUDIT.md) · [Test plan](TEST.md) · [Release process](RELEASES.md) · [MIT](LICENSE)

The extension uses plain JavaScript with no build step. Only the contents of `extension/` belong in the Firefox package. Use synthetic data for reports and screenshots. Never include a private server address, password, magnet link or tracker URL.
