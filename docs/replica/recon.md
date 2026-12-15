# Replica — carte de reconnaissance : agenda de référence (Google Agenda, mobile Android)

Portée : application mobile Android, boucle cœur « voir sa journée/semaine → ajouter → être rappelé ». Pour un responsable sûreté sur Samsung A07, un seul utilisateur.
Salle blanche : uniquement des sources publiques (centre d'aide, fiche Play Store, doc publique de l'API). Aucun code, logo, nom, icône ni capture de l'original dans le clone. Nom du clone : **Consigne**.

## Sources
| Source | URL |
|---|---|
| Centre d'aide (vues, créer un événement, rappels) | https://support.google.com/calendar |
| Fiche Play Store | https://play.google.com/store/apps/details?id=com.google.android.calendar |
| Doc publique API (Events, colorId, reminders) | https://developers.google.com/calendar/api/v3/reference/events |
| Compte de l'utilisateur (via connecteur MCP Google Calendar) | lecture/écriture de ses propres événements |

## Écrans
| ID | Écran | Route | Rôle | Composants | États |
|---|---|---|---|---|---|
| S01 | Planning (liste) | #liste | jours à venir en liste | barre haute, en-têtes de jour, pastilles | vide, chargement, rempli, erreur, hors connexion |
| S02 | Jour | #jour | grille horaire 24 h | colonne heures, blocs, ligne « maintenant » | vide, rempli |
| S03 | Semaine (3 jours sur mobile, 7 au-delà) | #semaine | grille multi-jours | idem S02 | idem |
| S04 | Mois | #mois | calendrier mensuel | cases jour, puces, aujourd'hui | rempli |
| S05 | Menu latéral | — | choix de vue, agendas, thème | tiroir | — |
| S06 | Fiche de création | — | vérifier avant d'inscrire | feuille du bas, type, date, heure, rappels | brouillon, envoi, erreur |
| S07 | Détail d'événement | — | lire / supprimer | feuille du bas | — |
| S08 | Rappel | — | alerte visible | fenêtre pop-up + son au toucher | — |

## Parcours
- F01 Ajouter à la voix : micro → dictée → fiche → Inscrire (3 touches).
- F02 Saisie rapide : barre « Ajouter… » → texte → fiche → Inscrire (3 touches).
- F03 Changer de vue : menu → vue (2 touches) ou glisser pour avancer/reculer.
- F04 Supprimer : événement → Supprimer → Confirmer (3 touches).
- F05 Être rappelé : pop-up dans la page à l'heure du rappel + rappel natif Google sur le téléphone.
Cas limites : micro refusé, agenda non relié, heure absente, événement sur la journée, chevauchements.

## Composants
Barre haute (titre mois, Aujourd'hui, recherche), tiroir, bouton flottant +, bouton micro, feuille du bas, pastille d'événement (3 types + autres), grille horaire, case mois, toast, pop-up de rappel.

## Modèle de données (déduit de la doc publique API, confiance haute)
Event { id, summary, start{dateTime|date}, end, colorId, description, location, reminders{overrides[{method,minutes}]}, calendarId }.
Type Consigne déduit de colorId (9 Appel, 5 Tâche, 10 RDV) ou du préfixe « Appel : ».

## Hors champ
Invitations/participants, salles, Meet, tâches natives, widgets d'écran d'accueil, notifications système hors navigateur (page dans un cadre sandbox), synchro hors ligne, édition d'un événement existant (pas d'outil update déclaré : à ajouter plus tard).

## Taille : S–M
Points durs : grille horaire lisible sur 360 px ; rappels fiables seulement page ouverte ; dictée selon l'appareil.


## Synthèses, schémas et exports (15 déc. 2026, v12)
Sources publiques consultées : article Plaud « templates » et page « meeting notes template » (structure d'un compte rendu). Salle blanche : seules les idées d'organisation sont reprises, ni nom, ni texte, ni visuel.
- Familles de modèles observées : réunion, appel commercial, cours / conférence, entretien, consultation médicale (SOAP) ; modèle personnalisé décrit par une consigne ; carte mentale ; partage du résultat.
- Structure d'un bon compte rendu : contexte, capture, résultats confirmés séparés de ce qui reste à vérifier, suivi personnel, éléments à transmettre, mots-clés de recherche.
- Choix pour Consigne : 12 modèles écrits en français (Complet, Court, Actions, Synthèse exécutive, Procès-verbal, Notes de réunion, Carte mentale, Processus, Plan d'actions, Questions-réponses, Rapport d'incident, Croquis) ; texte modifiable ; schémas dessinés par l'app ; dessin au doigt ; photos ; génération d'un schéma sur consigne (texte local, ou illustration IA dans Claude) ; export PDF, Word, PowerPoint générés dans la page, sans serveur.
