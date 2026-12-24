# Consigne

Agenda vocal en français pour mobile (priorité Samsung A07), relié à Google Agenda et Google Drive.

- Vues Planning, Jour, 3 jours, Semaine, Mois, avec un bouton Aujourd'hui et le glissement d'une période à l'autre
- Saisie rapide en langage naturel et fiche à valider avant chaque inscription ; modifier ou supprimer une consigne depuis sa fiche
- Mode sans connexion (secours si la connexion Google échoue) : consignes gardées sur le téléphone, lien « Ouvrir dans Google Agenda », export .ics avec rappels, enregistrements en .txt
- Enregistreur : note vocale ou réunion, transcription, résumé, points clés, décisions, actions avec leur responsable
- Synthèses en 12 modèles (complet, court, actions, synthèse exécutive, procès-verbal, notes de réunion, carte mentale, processus, plan d'actions, questions-réponses, rapport d'incident, croquis), modifiables, avec schémas, dessin au doigt, photos et génération d'un schéma sur consigne
- Export en PDF, Word (.docx) et PowerPoint (.pptx) générés dans la page, partage du fichier, copie, WhatsApp, e-mail, lien Drive
- Couleurs par type d'événement : Appel (9), Tâche (5), Rendez-vous (10)
- Rappels : notifications de Google Agenda sur le téléphone, plus une fenêtre de rappel dans la page quand elle est ouverte
- Sauvegarde compacte sur Google Drive : texte .txt (option .txt.gz) dans le dossier « Consigne - Enregistrements »
- Application transférable : lien d'invitation, chaque personne se connecte avec son propre compte Google
- Écran de connexion des services, mode clair, sombre ou automatique

## Utiliser Consigne

- Hors de Claude (recommandé au quotidien) : suivre [MISE-EN-ROUTE.md](MISE-EN-ROUTE.md), application installable depuis Chrome (GitHub Pages).
- Dans Claude : ouverte comme Artifact, avec les connecteurs Google Calendar et Google Drive.

## Fonctionnement

`index.html` est une page autonome publiée comme Artifact Claude. Les connecteurs (Google Calendar, Google Drive), la dictée et l'analyse passent par `claude.use("mcp" | "dictation" | "sample")`. Hors de claude.ai, la même page passe en mode autonome : API Google en direct (OAuth), dictée de Chrome, service worker et manifeste pour l'installation.

Capacités déclarées : `dictation`, `sample`, `mcp` (Google Calendar : create_event, list_events, delete_event, list_calendars ; Google Drive : create_file, search_files).

## Documents

- `docs/replica/` : reconnaissance, matrice des fonctionnalités et journal de construction (méthode en salle blanche : aucun code, nom ni élément graphique repris de Google ou de Plaud)
- `captures/` : captures en largeur mobile (360 px)


## Agent de synthèse (v15)
Analyse locale déterministe et extractive : nettoyage de la transcription, phrases clés, décisions, actions (responsable, échéance citée), risques, questions. Rien n'est inventé ; une section sans contenu n'apparaît pas. Option : modèle externe avec une clé personnelle (stockée sur l'appareil), avec contrôle anti-invention (nombres et noms propres vérifiés dans la transcription, texte refusé si trop d'écarts).

## Composants tiers
- `vendor/pdfjs/` : PDF.js (Mozilla, licence Apache 2.0, copie de la licence incluse) pour lire le texte des PDF sur l'appareil, sans envoi à un serveur.
- Règles de nettoyage de la dictée (hésitations, mots répétés) adaptées de [Handy](https://github.com/cjpais/Handy), licence MIT, © 2025 CJ Pais.

## Sans Internet (v73)
- La transcription n'est pas faite sur le téléphone (choix : trop d'erreurs) : l'audio est gardé, puis transcrit en ligne au retour du réseau.
- L'agenda Google reste visible (dernière lecture, 31 jours passés et 400 événements au plus, effacée à la déconnexion). Une consigne validée sans réseau est gardée, puis inscrite une seule fois au retour du réseau.
- Réseau trop lent : l'appli s'ouvre depuis la copie du téléphone après 4 secondes.

## Contrôles

`NODE_PATH=$(npm root -g) node tests/tout.js` ouvre l'appli dans un navigateur et vérifie les dates dites, les synthèses, la transcription, les clés IA, les sources (YouTube, pages web, PDF, Word, Excel…), les exports et l'usage courant. Les services IA et Google y sont simulés. `python tests/exports.py DOSSIER` ouvre ensuite chaque fichier exporté (python-docx, python-pptx, pypdf).
