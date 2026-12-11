# Consigne

Agenda vocal en français pour mobile (priorité Samsung A07), relié à Google Agenda et Google Drive.

- Vues Planning, Jour, 3 jours, Semaine, Mois, avec un bouton Aujourd'hui et le glissement d'une période à l'autre
- Saisie rapide en langage naturel et fiche à valider avant chaque inscription
- Enregistreur : note vocale ou réunion, transcription, résumé, décisions, actions avec leur responsable
- Couleurs par type d'événement : Appel (9), Tâche (5), Rendez-vous (10)
- Rappels : notifications de Google Agenda sur le téléphone, plus une fenêtre de rappel dans la page quand elle est ouverte
- Sauvegarde compacte sur Google Drive : texte .txt (option .txt.gz) dans le dossier « Consigne - Enregistrements »
- Écran de connexion des services, mode clair, sombre ou automatique

## Fonctionnement

`index.html` est une page autonome publiée comme Artifact Claude. Les connecteurs (Google Calendar, Google Drive), la dictée et l'analyse passent par `claude.use("mcp" | "dictation" | "sample")`. Ouverte hors de claude.ai, la page affiche des exemples.

Capacités déclarées : `dictation`, `sample`, `mcp` (Google Calendar : create_event, list_events, delete_event, list_calendars ; Google Drive : create_file, search_files).

## Documents

- `docs/replica/` : reconnaissance, matrice des fonctionnalités et journal de construction (méthode en salle blanche : aucun code, nom ni élément graphique repris de Google ou de Plaud)
- `captures/` : captures en largeur mobile (360 px)
