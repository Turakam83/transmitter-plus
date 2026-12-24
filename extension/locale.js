'use strict'
const supportedLanguages=['fr','en','es','de','it']
const translations=[
["Connexion","Connection","Conexión","Verbindung","Connessione"],
["Téléchargements","Downloads","Descargas","Downloads","Download"],
["Apparence","Appearance","Apariencia","Darstellung","Aspetto"],
["Avertissements","Warnings","Avisos","Warnungen","Avvisi"],
["À propos","About","Acerca de","Über","Informazioni"],
["Langue","Language","Idioma","Sprache","Lingua"],
["Langue du navigateur","Browser language","Idioma del navegador","Browsersprache","Lingua del browser"],
["Non configuré","Not configured","Sin configurar","Nicht eingerichtet","Non configurato"],
["Connecté","Connected","Conectado","Verbunden","Connesso"],
["Vérification…","Checking…","Verificando…","Prüfung…","Verifica…"],
["Hors connexion","Offline","Sin conexión","Offline","Non connesso"],
["Réglages","Settings","Ajustes","Einstellungen","Impostazioni"],
["Serveur Transmission","Transmission server","Servidor de Transmission","Transmission-Server","Server Transmission"],
["URL du serveur","Server URL","URL del servidor","Server-URL","URL del server"],
["Avec ou sans /rpc à la fin de l’adresse.","The final /rpc is optional.","El sufijo /rpc es opcional.","Die Endung /rpc ist optional.","Il suffisso /rpc è facoltativo."],
["Nom d’utilisateur","Username","Usuario","Benutzername","Nome utente"],
["Mot de passe","Password","Contraseña","Passwort","Password"],
["Afficher","Show","Mostrar","Anzeigen","Mostra"],
["Masquer","Hide","Ocultar","Verbergen","Nascondi"],
["Utilise les identifiants de Transmission avec une adresse HTTPS.","Use your Transmission credentials with an HTTPS address.","Usa tus credenciales de Transmission con una dirección HTTPS.","Verwende deine Transmission-Zugangsdaten mit einer HTTPS-Adresse.","Usa le credenziali di Transmission con un indirizzo HTTPS."],
["Se souvenir de moi sur cet appareil","Remember me on this device","Recordarme en este dispositivo","Auf diesem Gerät merken","Ricordami su questo dispositivo"],
["Le mot de passe reste en mémoire pour la session. Si tu actives cette option, le mot de passe chiffré et sa clé restent dans le même profil Firefox.","The password stays in memory for this session. With this option enabled, the encrypted password and its key are saved in the same Firefox profile.","La contraseña queda en memoria durante la sesión. Al activar esta opción, la contraseña cifrada y su clave se guardan en el mismo perfil de Firefox.","Das Passwort bleibt für die Sitzung im Speicher. Bei aktivierter Option werden das verschlüsselte Passwort und sein Schlüssel im selben Firefox-Profil gespeichert.","La password rimane in memoria per la sessione. Con questa opzione, la password cifrata e la chiave vengono salvate nello stesso profilo Firefox."],
["Adresse web personnalisée (facultative)","Custom web address (optional)","Dirección web personalizada (opcional)","Eigene Webadresse (optional)","Indirizzo web personalizzato (facoltativo)"],
["Laisse ce champ vide pour ouvrir l’interface web de Transmission.","Leave blank to open the Transmission web interface.","Deja el campo vacío para abrir la interfaz web de Transmission.","Leer lassen, um die Weboberfläche von Transmission zu öffnen.","Lascia vuoto per aprire l’interfaccia web di Transmission."],
["Tester et enregistrer","Test and save","Probar y guardar","Testen und speichern","Verifica e salva"],
["Ajout depuis Firefox","Adding from Firefox","Añadir desde Firefox","Aus Firefox hinzufügen","Aggiunta da Firefox"],
["Demander le dossier de téléchargement à chaque ajout","Ask for the download folder each time","Preguntar siempre por la carpeta de descarga","Bei jedem Hinzufügen nach dem Downloadordner fragen","Chiedi sempre la cartella di download"],
["Sinon, Transmission utilise son dossier par défaut. Les chemins sont ceux du serveur ou du conteneur Docker.","Otherwise Transmission uses its default folder. Paths refer to the server or Docker container.","Si no, Transmission usa su carpeta predeterminada. Las rutas corresponden al servidor o contenedor Docker.","Sonst verwendet Transmission den Standardordner. Die Pfade gelten auf dem Server oder im Docker-Container.","Altrimenti Transmission usa la cartella predefinita. I percorsi si riferiscono al server o al container Docker."],
["Suppression des torrents","Removing torrents","Eliminar torrents","Torrents entfernen","Rimozione dei torrent"],
["Supprimer aussi les fichiers du torrent sur le serveur","Also delete the torrent files on the server","Eliminar también los archivos del torrent del servidor","Auch die Dateien des Torrents auf dem Server löschen","Elimina anche i file del torrent sul server"],
["Le deuxième clic sur la corbeille supprimera aussi les fichiers si cette option est activée. D’autres torrents peuvent utiliser les mêmes fichiers.","When enabled, the second click on the trash icon also deletes the files. Other torrents may use the same files.","Si activas esta opción, el segundo clic en la papelera también borrará los archivos. Otros torrents pueden usarlos.","Wenn aktiviert, löscht der zweite Klick auf den Papierkorb auch die Dateien. Andere Torrents verwenden möglicherweise dieselben Dateien.","Se attiva, il secondo clic sul cestino elimina anche i file. Altri torrent potrebbero usare gli stessi file."],
["Thème","Theme","Tema","Design","Tema"],
["Sombre","Dark","Oscuro","Dunkel","Scuro"],
["Clair","Light","Claro","Hell","Chiaro"],
["Couleurs des labels","Label colors","Colores de etiquetas","Label-Farben","Colori etichette"],
["Les labels apparaîtront après connexion.","Labels will appear once connected.","Las etiquetas aparecerán tras conectar.","Labels erscheinen nach dem Verbindungsaufbau.","Le etichette appariranno dopo la connessione."],
["Afficher les avertissements des trackers","Show tracker warnings","Mostrar avisos de trackers","Tracker-Warnungen anzeigen","Mostra avvisi dei tracker"],
["Aucune notification, aucun son. Survole le triangle pour connaître la raison.","No notifications or sounds. Hover over the triangle for details.","Sin notificaciones ni sonidos. Pasa el cursor sobre el triángulo para ver los detalles.","Keine Benachrichtigungen oder Töne. Für Details mit der Maus auf das Dreieck zeigen.","Nessuna notifica o suono. Passa sul triangolo per i dettagli."],
["Signification des symboles","What the symbols mean","Significado de los símbolos","Bedeutung der Symbole","Significato dei simboli"],
["Identifiants refusés ou torrent non enregistré sur le tracker.","Credentials rejected or torrent not registered on the tracker.","Credenciales rechazadas o torrent no registrado en el tracker.","Zugangsdaten abgelehnt oder Torrent nicht beim Tracker registriert.","Credenziali rifiutate o torrent non registrato sul tracker."],
["Tous les trackers sont injoignables depuis au moins trois heures.","All trackers have been unreachable for at least three hours.","Ningún tracker responde desde hace al menos tres horas.","Alle Tracker sind seit mindestens drei Stunden nicht erreichbar.","Tutti i tracker sono irraggiungibili da almeno tre ore."],
["Projet indépendant inspiré de Transmitter par Val Packett.","Independent project inspired by Transmitter by Val Packett.","Proyecto independiente inspirado en Transmitter de Val Packett.","Unabhängiges Projekt nach dem Vorbild von Transmitter von Val Packett.","Progetto indipendente ispirato a Transmitter di Val Packett."],
["Assistance","Support","Ayuda","Hilfe","Assistenza"],
["Masque les identifiants et les adresses privées avant de partager une capture.","Hide credentials and private addresses before sharing a screenshot.","Oculta las credenciales y direcciones privadas antes de compartir una captura.","Vor dem Teilen eines Screenshots Zugangsdaten und private Adressen ausblenden.","Nascondi credenziali e indirizzi privati prima di condividere una schermata."],
["Signaler un problème ↗","Report an issue ↗","Informar de un problema ↗","Problem melden ↗","Segnala un problema ↗"],
["Connexion réussie","Connected successfully","Conexión correcta","Verbindung hergestellt","Connessione riuscita"],
["Connexion en cours…","Connecting…","Conectando…","Verbindung wird hergestellt…","Connessione in corso…"],
["Échec de la configuration","Setup failed","Error de configuración","Einrichtung fehlgeschlagen","Configurazione non riuscita"],
["✓ Réglages enregistrés","✓ Settings saved","✓ Ajustes guardados","✓ Einstellungen gespeichert","✓ Impostazioni salvate"],
["Test en cours…","Testing…","Probando…","Test läuft…","Verifica in corso…"],
["Réessayer","Retry","Reintentar","Erneut versuchen","Riprova"],
["Laisser vide pour conserver le mot de passe","Leave blank to keep password","Dejar vacío para conservarla","Leer lassen zum Beibehalten","Lascia vuoto per mantenerla"],
["Pour retirer les identifiants, efface également le nom d’utilisateur.","To remove credentials, clear the username too.","Para borrar las credenciales, borra también el usuario.","Zum Entfernen der Zugangsdaten auch den Benutzernamen löschen.","Per rimuovere le credenziali, cancella anche il nome utente."],
["Vérification du serveur Transmission…","Checking Transmission server…","Verificando el servidor…","Transmission-Server wird geprüft…","Verifica del server in corso…"],
["Indique aussi le nom d’utilisateur.","Enter a username too.","Indica también el usuario.","Gib auch den Benutzernamen ein.","Inserisci anche il nome utente."],
["Utilise HTTPS pour transmettre les identifiants.","Use HTTPS to send credentials.","Usa HTTPS para enviar las credenciales.","Verwende HTTPS für die Zugangsdaten.","Usa HTTPS per inviare le credenziali."],
["Saisis le mot de passe de ce serveur.","Enter this server’s password.","Introduce la contraseña de este servidor.","Gib das Passwort dieses Servers ein.","Inserisci la password del server."],
["Accès à cet hôte refusé.","Host permission denied.","Acceso denegado al servidor.","Zugriff auf diesen Host verweigert.","Accesso al server negato."],
["Réponse inattendue.","Unexpected response.","Respuesta inesperada.","Unerwartete Antwort.","Risposta imprevista."],
["Le serveur ne répond pas.","The server is not responding.","El servidor no responde.","Der Server antwortet nicht.","Il server non risponde."],
["Vérifie l’adresse du serveur et sa disponibilité.","Check the server address and availability.","Comprueba la dirección y disponibilidad del servidor.","Überprüfe die Serveradresse und Erreichbarkeit.","Verifica indirizzo e disponibilità del server."],
["Réglages enregistrés.","Settings saved.","Ajustes guardados.","Einstellungen gespeichert.","Impostazioni salvate."],
["Aucun torrent actif","No active torrents","Ningún torrent activo","Keine aktiven Torrents","Nessun torrent attivo"],
["1 torrent actif","1 active torrent","1 torrent activo","1 aktiver Torrent","1 torrent attivo"],
["torrents actifs","active torrents","torrents activos","aktive Torrents","torrent attivi"],
["sur Transmission.","on Transmission.","en Transmission.","auf Transmission.","su Transmission."],
["Préférence enregistrée.","Preference saved.","Preferencia guardada.","Einstellung gespeichert.","Preferenza salvata."],
["Enregistrement impossible.","Could not save.","No se pudo guardar.","Speichern fehlgeschlagen.","Salvataggio non riuscito."],
["Recherche des labels…","Loading labels…","Cargando etiquetas…","Labels werden geladen…","Caricamento etichette…"],
["Clique sur une couleur pour la modifier. Les changements sont enregistrés automatiquement.","Click a color to edit it. Changes are saved automatically.","Haz clic en un color para cambiarlo. Se guarda automáticamente.","Farbe zum Ändern anklicken. Änderungen werden automatisch gespeichert.","Fai clic su un colore per modificarlo. Le modifiche vengono salvate automaticamente."],
["Aucun label sur ce serveur.","No labels on this server.","No hay etiquetas en este servidor.","Keine Labels auf diesem Server.","Nessuna etichetta su questo server."],
["Couleur enregistrée pour","Color saved for","Color guardado para","Farbe gespeichert für","Colore salvato per"],
["Labels indisponibles. Vérifie la connexion à Transmission.","Labels unavailable. Check your connection.","Etiquetas no disponibles. Comprueba la conexión.","Labels nicht verfügbar. Verbindung prüfen.","Etichette non disponibili. Verifica la connessione."],
["Avertissements activés.","Warnings enabled.","Avisos activados.","Warnungen aktiviert.","Avvisi attivati."],
["Avertissements désactivés.","Warnings disabled.","Avisos desactivados.","Warnungen deaktiviert.","Avvisi disattivati."],
["Configure d’abord ton serveur.","Set up your server first.","Configura primero el servidor.","Zuerst den Server einrichten.","Configura prima il server."],
["Suppression des fichiers activée pour ce serveur et ce compte.","File deletion enabled for this server and account.","Eliminación de archivos activada para este servidor y cuenta.","Dateilöschung für diesen Server und dieses Konto aktiviert.","Eliminazione dei file attiva per questo server e account."],
["Les fichiers resteront sur le serveur.","Files will stay on the server.","Los archivos permanecerán en el servidor.","Dateien bleiben auf dem Server.","I file resteranno sul server."],
["Impossible d’enregistrer ce réglage.","Could not save this setting.","No se pudo guardar este ajuste.","Einstellung konnte nicht gespeichert werden.","Impossibile salvare questa impostazione."],
["5 dernières minutes","Last 5 minutes","Últimos 5 minutos","Letzte 5 Minuten","Ultimi 5 minuti"],
["Actualiser","Refresh","Actualizar","Aktualisieren","Aggiorna"],
["Changer de thème","Switch theme","Cambiar tema","Design wechseln","Cambia tema"],
["Torrents actifs","Active torrents","Torrents activos","Aktive Torrents","Torrent attivi"],
["État","Status","Estado","Status","Stato"],
["Rechercher","Search","Buscar","Suchen","Cerca"],
["Rechercher un torrent…","Search torrents…","Buscar torrent…","Torrent suchen…","Cerca torrent…"],
["Tous les labels","All labels","Todas las etiquetas","Alle Labels","Tutte le etichette"],
["Tous les trackers","All trackers","Todos los trackers","Alle Tracker","Tutti i tracker"],
["Inverser le tri","Reverse order","Invertir orden","Reihenfolge umkehren","Inverti ordine"],
["Choisir le critère de tri","Sort by","Ordenar por","Sortieren nach","Ordina per"],
["Réinitialiser les filtres et le tri","Reset filters and sorting","Restablecer filtros y orden","Filter und Sortierung zurücksetzen","Reimposta filtri e ordine"],
["Plus récents ↓","Newest ↓","Más recientes ↓","Neueste ↓","Più recenti ↓"],
["Plus anciens ↑","Oldest ↑","Más antiguos ↑","Ältere zuerst ↑","Meno recenti ↑"],
["Ratio décroissant ↓","Ratio ↓","Ratio ↓","Verhältnis ↓","Rapporto ↓"],
["Ratio croissant ↑","Ratio ↑","Ratio ↑","Verhältnis ↑","Rapporto ↑"],
["Taille décroissante ↓","Largest ↓","Mayor tamaño ↓","Größte ↓","Più grandi ↓"],
["Taille croissante ↑","Smallest ↑","Menor tamaño ↑","Kleinste ↑","Più piccoli ↑"],
["Nom A à Z ↑","Name A to Z ↑","Nombre A a Z ↑","Name A bis Z ↑","Nome A-Z ↑"],
["Nom Z à A ↓","Name Z to A ↓","Nombre Z a A ↓","Name Z bis A ↓","Nome Z-A ↓"],
["Réception","Download","Descarga","Empfang","Ricezione"],
["Envoi","Upload","Subida","Versand","Invio"],
["Téléchargement","Downloading","Descargando","Downloads","In download"],
["En partage","Seeding","Compartiendo","Seeding","In condivisione"],
["Tous","All","Todos","Alle","Tutti"],
["En cours","Downloading","Descargando","Aktiv","In corso"],
["En pause","Paused","En pausa","Pausiert","In pausa"],
["Sans label","No label","Sin etiqueta","Ohne Label","Senza etichetta"],
["Aucun tracker","No tracker","Sin tracker","Kein Tracker","Nessun tracker"],
["En attente","Waiting","En espera","Warten","In attesa"],
["Vérification","Checking","Verificando","Prüfung","Verifica"],
["En file","Queued","En cola","Warteschlange","In coda"],
["Estimation…","Estimating…","Calculando…","Berechnung…","Calcolo…"],
["Reste","Remaining","Faltan","Restzeit","Rimane"],
["Suspendu","Stopped","Detenido","Gestoppt","Fermo"],
["Reprendre","Resume","Reanudar","Fortsetzen","Riprendi"],
["Mettre en pause","Pause","Pausar","Pausieren","Pausa"],
["domaines de trackers","tracker domains","dominios de trackers","Tracker-Domains","domini dei tracker"],
["Ouvrir les réglages","Open settings","Abrir ajustes","Einstellungen öffnen","Apri impostazioni"],
["Aucun torrent ne correspond à ces critères.","No matching torrents.","No hay torrents que coincidan.","Keine passenden Torrents.","Nessun torrent corrispondente."],
["Supprimer le torrent et ses fichiers","Delete torrent and files","Eliminar torrent y archivos","Torrent und Dateien löschen","Elimina torrent e file"],
["Retirer le torrent en conservant les fichiers","Remove torrent and keep files","Eliminar torrent y conservar archivos","Torrent entfernen und Dateien behalten","Rimuovi torrent e conserva i file"],
["Un autre clic supprimera le torrent ET ses fichiers","Click again to delete the torrent AND its files","Otro clic borrará el torrent Y sus archivos","Noch ein Klick löscht Torrent UND Dateien","Un altro clic elimina il torrent E i suoi file"],
["Un autre clic retirera le torrent sans toucher aux fichiers","Click again to remove only the torrent","Otro clic eliminará solo el torrent","Noch ein Klick entfernt nur den Torrent","Un altro clic rimuove solo il torrent"],
["Serveur modifié. Rouvre la fenêtre.","Server changed. Reopen this window.","Servidor modificado. Vuelve a abrir la ventana.","Server geändert. Fenster erneut öffnen.","Server modificato. Riapri la finestra."],
["Réglages modifiés. Rouvre Transmitter+.","Settings changed. Reopen Transmitter+.","Ajustes modificados. Vuelve a abrir Transmitter+.","Einstellungen geändert. Transmitter+ erneut öffnen.","Impostazioni cambiate. Riapri Transmitter+."],
["Configure ton serveur Transmission pour commencer.","Set up your Transmission server to begin.","Configura tu servidor Transmission para empezar.","Richte zuerst deinen Transmission-Server ein.","Configura il server Transmission per iniziare."],
["Connexion…","Connecting…","Conectando…","Verbinden…","Connessione…"],
["Ajouter à Transmission","Add to Transmission","Añadir a Transmission","Zu Transmission hinzufügen","Aggiungi a Transmission"],
["Dossier de téléchargement sur le serveur","Download folder on the server","Carpeta de descarga en el servidor","Downloadordner auf dem Server","Cartella di download sul server"],
["Dossier par défaut de Transmission","Default Transmission folder","Carpeta predeterminada de Transmission","Standardordner von Transmission","Cartella predefinita di Transmission"],
["Choisis un dossier existant ou saisis son chemin absolu. Laisse vide pour utiliser le dossier par défaut.","Choose a folder or enter its absolute path. Leave blank for the default folder.","Elige una carpeta o indica su ruta absoluta. Deja vacío para usar la predeterminada.","Ordner wählen oder absoluten Pfad angeben. Leer lassen für den Standardordner.","Scegli una cartella o inserisci il percorso assoluto. Lascia vuoto per quella predefinita."],
["Ajouter","Add","Añadir","Hinzufügen","Aggiungi"],
["Annuler","Cancel","Cancelar","Abbrechen","Annulla"],
["Fermer","Close","Cerrar","Schließen","Chiudi"],
["Lien incompatible.","Unsupported link.","Enlace no compatible.","Link nicht unterstützt.","Link non supportato."],
["Indique un chemin absolu du serveur.","Enter an absolute server path.","Escribe una ruta absoluta del servidor.","Absoluten Serverpfad angeben.","Inserisci un percorso assoluto del server."],
["Configuration modifiée. Recommence depuis le lien.","Settings changed. Try the link again.","Configuración modificada. Reintenta desde el enlace.","Konfiguration geändert. Link erneut verwenden.","Configurazione modificata. Riprova dal link."],
["Ce torrent est déjà présent.","Torrent already added.","El torrent ya existe.","Torrent bereits vorhanden.","Torrent già presente."],
["Ajout non confirmé.","Addition not confirmed.","No se confirmó la adición.","Hinzufügen nicht bestätigt.","Aggiunta non confermata."],
["Torrent ajouté.","Torrent added.","Torrent añadido.","Torrent hinzugefügt.","Torrent aggiunto."],
["Ajout impossible.","Could not add torrent.","No se pudo añadir.","Hinzufügen fehlgeschlagen.","Aggiunta non riuscita."],
["Demande expirée.","Request expired.","Solicitud caducada.","Anfrage abgelaufen.","Richiesta scaduta."],
["Recherche des dossiers…","Loading folders…","Buscando carpetas…","Ordner werden geladen…","Ricerca cartelle…"],
["Par défaut","Default","Predeterminado","Standard","Predefinita"],
["Suggestions indisponibles. Saisis un chemin ou laisse le champ vide.","Suggestions unavailable. Enter a path or leave blank.","Sin sugerencias. Indica una ruta o deja en blanco.","Keine Vorschläge. Pfad eingeben oder leer lassen.","Suggerimenti non disponibili. Inserisci un percorso o lascia vuoto."],
["Ajout en cours…","Adding…","Añadiendo…","Hinzufügen…","Aggiunta in corso…"],
["Utilise une adresse HTTP ou HTTPS sans identifiants ni paramètres.","Use an HTTP or HTTPS address without credentials or parameters.","Usa HTTP o HTTPS sin credenciales ni parámetros.","HTTP- oder HTTPS-Adresse ohne Zugangsdaten oder Parameter verwenden.","Usa HTTP o HTTPS senza credenziali o parametri."],
["Le nom d’utilisateur ne peut pas contenir deux-points.","Username cannot contain a colon.","El usuario no puede contener dos puntos.","Der Benutzername darf keinen Doppelpunkt enthalten.","Il nome utente non può contenere due punti."],
["Serveur modifié. Rouvre Transmitter+.","Server changed. Reopen Transmitter+.","Servidor modificado. Abre Transmitter+ de nuevo.","Server geändert. Transmitter+ erneut öffnen.","Server cambiato. Riapri Transmitter+."],
["Les identifiants nécessitent une adresse HTTPS correspondant au serveur enregistré.","Credentials require the saved server’s HTTPS address.","Las credenciales requieren la dirección HTTPS del servidor guardado.","Zugangsdaten erfordern die gespeicherte HTTPS-Serveradresse.","Le credenziali richiedono l’indirizzo HTTPS del server salvato."],
["Accès refusé. Vérifie le nom d’utilisateur et le mot de passe Transmission.","Access denied. Check your Transmission username and password.","Acceso denegado. Comprueba usuario y contraseña de Transmission.","Zugriff verweigert. Benutzername und Passwort für Transmission prüfen.","Accesso negato. Verifica nome utente e password di Transmission."],
["Erreur HTTP","HTTP error","Error HTTP","HTTP-Fehler","Errore HTTP"],
["Réponse inattendue. Vérifie l’adresse du serveur Transmission.","Unexpected response. Check the Transmission address.","Respuesta inesperada. Comprueba la dirección del servidor.","Unerwartete Antwort. Serveradresse prüfen.","Risposta imprevista. Verifica l’indirizzo del server."],
["Requête refusée par Transmission.","Transmission rejected the request.","Transmission rechazó la solicitud.","Anfrage von Transmission abgelehnt.","Richiesta rifiutata da Transmission."],
["Cible invalide.","Invalid target.","Destino no válido.","Ungültiges Ziel.","Destinazione non valida."],
["Un tracker refuse les identifiants.","A tracker rejected the credentials.","Un tracker rechazó las credenciales.","Ein Tracker lehnt die Zugangsdaten ab.","Un tracker ha rifiutato le credenziali."],
["Un tracker indique que ce torrent est supprimé ou non enregistré.","A tracker reports the torrent as removed or unregistered.","Un tracker indica que el torrent se eliminó o no está registrado.","Ein Tracker meldet den Torrent als gelöscht oder nicht registriert.","Un tracker indica che il torrent è stato rimosso o non registrato."],
["Tous les trackers sont injoignables depuis au moins 3 heures.","All trackers have been unreachable for at least 3 hours.","Ningún tracker responde desde hace al menos 3 horas.","Alle Tracker sind seit mindestens 3 Stunden nicht erreichbar.","Tutti i tracker sono irraggiungibili da almeno 3 ore."],
["Saisis à nouveau ton mot de passe dans les réglages de Transmitter+.","Re-enter your password in Transmitter+ settings.","Vuelve a escribir tu contraseña en los ajustes de Transmitter+.","Passwort in den Transmitter+ Einstellungen erneut eingeben.","Reinserisci la password nelle impostazioni di Transmitter+."],
["Torrent déjà présent","Torrent already added","Torrent ya presente","Torrent bereits vorhanden","Torrent già presente"],
["Torrent ajouté","Torrent added","Torrent añadido","Torrent hinzugefügt","Torrent aggiunto"],
["Mo/s","MB/s","MB/s","MB/s","MB/s"],
["Go","GB","GB","GB","GB"],
["sur","of","de","von","su"],
["Label","Label","Etiqueta","Label","Etichetta"],
["Ratio","Ratio","Ratio","Verhältnis","Rapporto"]
]
const bySource=new Map(translations.map(row=>[row[0],row]))
function languageSetting(){
 let v
 try{v=localStorage.getItem('tp.language')}catch{}
 return supportedLanguages.includes(v)?v:'auto'
}
function resolveLanguage(choice,ui){
 const lang=choice==='auto'?ui.toLowerCase().split(/[-_]/)[0]:choice
 return supportedLanguages.includes(lang)?lang:'en'
}
function currentLanguage(){
 return resolveLanguage(languageSetting(),browser.i18n.getUILanguage())
}
let currentLocale=currentLanguage()
function tr(source){
 return bySource.get(source)?.[supportedLanguages.indexOf(currentLocale)]??source
}
// Collect static text only, before any server data or user-supplied labels are rendered.
const localizedNodes=[]
function applyLanguage(){
 currentLocale=currentLanguage()
 document.documentElement.lang=currentLocale
 for(const fn of localizedNodes)fn()
}
if(document.body){
 for(const el of document.body.querySelectorAll('*:not(script):not(style)')){
  for(const node of el.childNodes){
   if(node.nodeType!==3)continue
   const source=node.nodeValue.trim()
   if(bySource.has(source))localizedNodes.push(()=>{node.nodeValue=tr(source)})
  }
  for(const attr of ['title','placeholder','aria-label']){
   const source=el.getAttribute(attr)
   if(bySource.has(source))localizedNodes.push(()=>el.setAttribute(attr,tr(source)))
  }
 }
 applyLanguage()
}
window.addEventListener('storage',e=>{
 if(e.key==='tp.language')applyLanguage()
})
