# <img src="extension/icon.svg" width="36" alt=""> Transmitter+

**Transmission dans la barre d’outils de Firefox** · [English](#english) · [Installation](INSTALL.md) · [Confidentialité](PRIVACY.md)

Suivez un téléchargement, vérifiez votre ratio ou ajoutez un lien magnet sans quitter la page en cours. Transmitter+ se connecte directement à Transmission, sur votre ordinateur ou sur un NAS.

**0.4.1 · Version de test non signée · Firefox pour ordinateur 140 ou plus récent**

[![Transmitter+ en thème sombre avec les débits sur cinq minutes, Ubuntu en cours de téléchargement et Debian en partage](docs/images/fr-1-overview.png)](docs/images/fr-1-overview.png)

*Visuels reconstitués avec des données fictives. Cliquez sur une image pour l’agrandir.*

<details>
<summary>Voir les quatre autres vues de Transmitter+</summary>

| Thème clair | Filtre Ubuntu et domaines des trackers |
| :---: | :---: |
| [![Thème clair](docs/images/fr-2-light.png)](docs/images/fr-2-light.png) | [![Filtre Ubuntu et domaines des trackers](docs/images/fr-3-filter.png)](docs/images/fr-3-filter.png) |
| **Thèmes et couleurs des labels** | **Dossier de téléchargement et suppression** |
| [![Thèmes et couleurs des labels](docs/images/fr-4-appearance.png)](docs/images/fr-4-appearance.png) | [![Dossier de téléchargement et suppression](docs/images/fr-5-downloads.png)](docs/images/fr-5-downloads.png) |

</details>

## Au quotidien

- **Suivi en direct.** Le badge indique le nombre de torrents actifs communiqué par Transmission. Les courbes montrent les débits de réception et d’envoi des cinq dernières minutes.
- **Recherche et tri.** Filtrez par état, label ou tracker. Cliquez sur le critère de tri pour inverser l’ordre. Les filtres et le tri sont mémorisés par serveur.
- **Trackers.** La mention `+1` indique un autre domaine. Survolez-la pour afficher la liste. Les avertissements apparaissent dans la ligne concernée, sans son ni notification.
- **Ajout par clic droit.** Envoyez un lien magnet ou une URL directe de fichier torrent. Le badge vert `+1` confirme l’ajout et le bleu `+0` indique un doublon. Choisissez un dossier à chaque ajout ou gardez celui de Transmission.
- **Pause, reprise et suppression.** Cliquez deux fois sur la corbeille dans les cinq secondes pour confirmer le retrait. **Les fichiers sont conservés par défaut.**
- **Personnalisation.** Choisissez le thème et les couleurs des labels. La langue suit Firefox par défaut. Le français, l’anglais, l’espagnol, l’allemand et l’italien sont disponibles.

## Essayer Transmitter+

1. [Téléchargez les sources](https://github.com/Turakam83/transmitter-plus/archive/refs/heads/main.zip) et décompressez l’archive.
2. Dans Firefox, ouvrez `about:debugging#/runtime/this-firefox`, cliquez sur **Charger un module complémentaire temporaire** et sélectionnez `extension/manifest.json`.
3. Ouvrez la roue dentée, renseignez l’adresse de Transmission et cliquez sur **Tester et enregistrer**. Utilisez HTTPS si le serveur demande des identifiants.

Le chargement temporaire prend fin au redémarrage de Firefox. Consultez le [guide de configuration](INSTALL.md) pour le passage depuis la 0.3.0 et les chemins Docker.

[Signaler un bug ou proposer une amélioration](https://github.com/Turakam83/transmitter-plus/issues/new/choose) · [Historique](CHANGELOG.md) · [Rapport de tests](AUDIT.md)

## English

**Transmission in your Firefox toolbar** · [Setup](INSTALL.md#english) · [Privacy](PRIVACY.md#english)

Track a download, check your share ratio or add a magnet link without leaving the current page. Transmitter+ connects directly to Transmission on your computer or NAS.

**0.4.1 · Unsigned test build · Desktop Firefox 140 or newer**

[![Transmitter+ in dark mode with five-minute speed graphs, Ubuntu downloading and Debian seeding](docs/images/en-1-overview.png)](docs/images/en-1-overview.png)

*Recreated interface views with fictional data. Click any image to enlarge it.*

<details>
<summary>Show four more views of Transmitter+</summary>

| Light theme | Ubuntu filter and tracker domains |
| :---: | :---: |
| [![Light theme](docs/images/en-2-light.png)](docs/images/en-2-light.png) | [![Ubuntu filter and tracker domains](docs/images/en-3-filter.png)](docs/images/en-3-filter.png) |
| **Themes and label colors** | **Download folder and file removal** |
| [![Themes and label colors](docs/images/en-4-appearance.png)](docs/images/en-4-appearance.png) | [![Download folder and file removal](docs/images/en-5-downloads.png)](docs/images/en-5-downloads.png) |

</details>

### Features

- **Live activity.** The badge shows the active torrent count reported by Transmission. The graphs cover the last five minutes of download and upload speeds.
- **Search and sort.** Filter by status, label or tracker. Click the current sort criterion to reverse the order. Filters and sorting are saved per server.
- **Trackers.** Hover over `+1` to see the additional tracker domain. Warnings appear next to the affected torrent without sounds or notifications.
- **Right-click to add.** Send a magnet link or direct torrent URL. A green `+1` confirms an addition. A blue `+0` means the torrent already exists. Choose a folder each time or use the server default.
- **Pause, resume and remove.** Click the bin twice within five seconds to confirm. **Files are kept by default.**
- **Personalization.** Customize themes and label colors. The interface follows Firefox’s language by default and supports English, French, Spanish, German and Italian.

### Try it

1. [Download the source archive](https://github.com/Turakam83/transmitter-plus/archive/refs/heads/main.zip) and extract it.
2. Open `about:debugging#/runtime/this-firefox` in Firefox, choose **Load Temporary Add-on** and select `extension/manifest.json`.
3. Open the settings gear, enter your Transmission server address, then test and save. Use HTTPS for authenticated connections.

Temporary installations end when Firefox restarts. See the [setup guide](INSTALL.md#english) for upgrade notes and Docker paths.

### Contributing

[Report a bug or suggest a feature](https://github.com/Turakam83/transmitter-plus/issues/new/choose). Please remove private filenames, server addresses, credentials and tracker URLs from reports and images.

The extension uses plain JavaScript with no build step. Only the contents of `extension/` belong in the Firefox package.

[Changes](CHANGELOG.md) · [Audit](AUDIT.md) · [Test plan](TEST.md) · [Release process](RELEASES.md) · [MIT license](LICENSE)
