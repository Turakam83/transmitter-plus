# Installation et configuration

## Français

1. Utilisez Firefox pour ordinateur 140 ou plus récent. Pour tester les sources, téléchargez le [dépôt ZIP](https://github.com/Turakam83/transmitter-plus/archive/refs/heads/main.zip) et décompressez-le. Le ZIP du dépôt entier ne se charge pas directement.
2. Ouvrez `about:debugging#/runtime/this-firefox`, cliquez sur **Charger un module complémentaire temporaire** et sélectionnez `extension/manifest.json`. Si vous avez le paquet Transmitter-Plus-0.4.2.zip, sélectionnez-le directement. Le chargement prend fin au redémarrage de Firefox.
3. Épinglez Transmitter+ dans le menu des extensions et cliquez sur la roue dentée. Saisissez par exemple `https://nas.example/transmission/`. Les suffixes /web/ et /rpc sont reconnus. Le serveur doit être accessible depuis Firefox.
4. Si nécessaire, saisissez les identifiants HTTP Basic du serveur Transmission sur HTTPS. En HTTP sans authentification, les échanges sont lisibles sur le réseau. Préférez HTTPS. L’adresse web personnalisée ne sert qu’au raccourci.
5. Cliquez sur **Tester et enregistrer**, autorisez l’hôte choisi puis vérifiez le bandeau vert et le compteur. En cas de refus, vérifiez l’URL, le certificat, les droits et la configuration du proxy. Une page de connexion web ou une redirection ne remplace pas l’accès RPC.
6. Dans Téléchargements, activez le choix du dossier pour saisir un chemin côté serveur, par exemple `/downloads` dans le conteneur. Sinon Transmission utilise son dossier par défaut. Laissez la suppression des fichiers désactivée pour conserver les données, notamment en cas de fichiers partagés.

### Passage depuis la 0.3.0

Notez vos préférences avant de remplacer la version temporaire. La 0.4.0 ajoute un identifiant Firefox fixe. Firefox peut lui attribuer un espace de stockage différent. Dans ce cas, reconfigurez la connexion et les préférences. Évitez de garder les deux versions chargées. Aucun transfert de mot de passe entre identifiants n’est prévu.

## English

1. Use desktop Firefox 140 or newer. Extract the [source archive](https://github.com/Turakam83/transmitter-plus/archive/refs/heads/main.zip).
2. Open `about:debugging#/runtime/this-firefox`, select **Load Temporary Add-on**, then choose `extension/manifest.json` or the standalone Transmitter-Plus-0.4.2.zip package. The full repository ZIP cannot be loaded directly. Temporary installations end on browser restart.
3. Pin the extension and open the gear. Enter the Transmission server address, e.g. `https://nas.example/transmission/`. Supply HTTP Basic credentials over HTTPS if needed. Anonymous HTTP is unencrypted. Prefer HTTPS.
4. Test and save, grant host access and check the green confirmation. Check the URL, certificate, permissions and reverse proxy if this fails. Login pages and redirects are unsupported. The optional web shortcut is independent.
5. The folder prompt uses server or container paths. Leave it off for the server default. Keep file deletion disabled to protect shared data.

Upgrading from 0.3.0 may require entering settings again because 0.4.0 introduces a stable Firefox ID. Record preferences beforehand and avoid loading both versions together.
