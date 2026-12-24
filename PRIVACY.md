# Confidentialité / Privacy

## Français

Transmitter+ communique avec le serveur Transmission choisi. Aucun service d’analyse, de publicité ou de télémétrie n’est intégré. Aucune donnée n’est envoyée au développeur par l’extension.

- L’extension envoie au serveur les commandes, identifiants de torrents concernés, dossier éventuel et, si configurés, les identifiants HTTP Basic sur HTTPS. Les cookies du navigateur sont exclus et les redirections refusées.
- Le clic droit « Ajouter à Transmission » transmet le lien complet sélectionné, paramètres inclus. Il peut contenir un jeton privé. Transmission peut contacter le site cible et les trackers. Utilisez uniquement des liens et un serveur de confiance.
- L’extension reçoit notamment les noms, labels, statistiques et adresses de trackers. Elle n’affiche que les domaines des trackers. Les courbes et le suivi des pannes restent en mémoire. Le texte de recherche n’est pas enregistré.
- Le profil Firefox conserve localement les adresses, le nom d’utilisateur, les réglages, les couleurs, les labels et domaines sélectionnés. Les préférences par serveur peuvent subsister après un changement de serveur. Sans mémorisation, le mot de passe reste en mémoire pendant la session. Avec mémorisation, le secret chiffré et la clé sont dans le même profil. Un accès complet au profil peut donc compromettre ce secret.
- Révoquez les autorisations d’hôtes inutilisées dans Firefox. Pour effacer les réglages et le mot de passe mémorisé, supprimez les données locales de l’extension. Les données déjà transmises dépendent du serveur. L’ouverture volontaire d’un raccourci web ou de GitHub suit les règles normales du navigateur.

## English

Transmitter+ sends RPC commands, selected torrent IDs, optional folders and any configured HTTPS Basic credentials to your chosen Transmission server. Browser cookies are omitted and redirects rejected. There are no analytics, ads or developer telemetry.

Adding a link sends its full URL or magnet, including potentially private tokens. Transmission may contact the destination and trackers. Only use trusted servers and links. The client receives torrent names, labels, statistics and tracker URLs. It displays tracker domains only. Graphs and outage observations stay in memory. Search text is not saved.

Firefox stores server and shortcut URLs, username, preferences, colors, selected labels and domains locally. Old server preferences can remain. Passwords stay in memory unless remembered. The encrypted password and key share the same Firefox profile, so full profile access can expose the secret. Revoke unused host permissions in Firefox and clear extension storage to erase saved settings and credentials. Server-side retention is independent. Opening web shortcuts and GitHub uses normal browser navigation.
