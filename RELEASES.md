# GitHub Releases

La version de référence est celle de extension/manifest.json. Les branches test/firefox-* conservent les essais. Les notes destinées aux [Releases](https://github.com/Turakam83/transmitter-plus/releases) sont dans releases/vX.Y.Z.md.

1. Partir d’une copie propre du commit validé sur main. Contrôler le journal, les notes et les tests indiqués dans TEST.md.
2. Exécuter `powershell -NoProfile -File scripts/package.ps1` pour produire le ZIP de test et calculer son empreinte SHA-256. Seul le contenu de extension/ est inclus.
3. Avec Git et GitHub CLI authentifié, ajouter `-Draft` pour préparer une préversion en brouillon sur le commit courant. Vérifier la cible, le ZIP, les notes et les contrôles ouverts dans AUDIT.md. Ne pas remplacer un tag existant.
4. La publication sur GitHub et la soumission à Mozilla sont deux opérations manuelles distinctes. Le script ne réalise aucune des deux.
