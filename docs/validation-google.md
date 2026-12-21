# Faire valider Consigne par Google (gratuit)

Tant que l'écran de consentement est en mode Test, seuls les comptes ajoutés à la main (100 au plus) se connectent, avec l'avertissement « application non validée ». Pour ouvrir Consigne à tous, Google doit valider l'appli, car elle demande l'accès à l'Agenda (`calendar.events`, droit classé sensible). La validation est gratuite. Pour un droit sensible, aucun audit de sécurité payant n'est demandé.

## Ce qui est prêt dans le dépôt
- Page d'accueil publique : `a-propos.html` (décrit l'appli, lien vers les règles).
- Règles de confidentialité : `confidentialite.html` (droits demandés, usage, déclaration « Limited Use », suppression).
- Lien vers les règles sur l'écran de connexion de l'appli.
- Avant l'envoi : remplacer `CONTACT_A_COMPLETER` dans les deux pages par l'adresse de contact publique choisie.

## Étapes (à faire par le propriétaire du projet Google Cloud « Consigne »)
1. Prouver que le site est à vous : Google Search Console, ajouter la propriété `https://ytl1-ops.github.io/` par fichier HTML (déposer le fichier donné par Google à la racine du dépôt `ytl1-ops.github.io`, ou par balise meta dans `a-propos.html`).
2. Console Google Cloud, projet Consigne, Google Auth Platform :
   - Image de marque : nom « Consigne », logo `icon-512.png` redimensionné en 120 × 120, adresse d'assistance, page d'accueil `https://ytl1-ops.github.io/AGENDA-VOICE/a-propos.html`, règles `https://ytl1-ops.github.io/AGENDA-VOICE/confidentialite.html`, domaine autorisé `ytl1-ops.github.io`.
   - Accès aux données : garder seulement `calendar.calendarlist.readonly`, `calendar.events`, `drive.file`. Pour chaque droit sensible, coller la justification ci-dessous.
3. Tourner la vidéo de démonstration (ci-dessous), la mettre sur YouTube en « Non répertoriée ».
4. Audience : « Publier l'application », puis « Préparer la validation » et envoyer. Google répond par e-mail, en général en quelques jours à quelques semaines, parfois avec des questions.

## Justification des droits (à coller)
- `calendar.events` : « Consigne est un agenda vocal. L'utilisateur dicte un rendez-vous ou un rappel, vérifie une fiche, puis Consigne crée l'événement dans son Google Agenda. Consigne affiche aussi le planning de l'utilisateur et lui permet de modifier ou supprimer une consigne qu'il a créée. Un droit en lecture seule ne permettrait pas de créer ces événements. »
- `calendar.calendarlist.readonly` : « Permet à l'utilisateur de choisir l'agenda où inscrire ses consignes. »

## Vidéo de démonstration (2 à 3 minutes, écran du téléphone ou du PC, en anglais ou sous-titrée)
1. Ouvrir `a-propos.html`, montrer le lien des règles de confidentialité.
2. Ouvrir l'appli, Menu, Connexions, « Se connecter avec Google ». Montrer l'écran de consentement de Google en entier, avec l'ID client visible dans la barre d'adresse (`client_id=`), puis accepter.
3. Montrer le planning chargé depuis Google Agenda (lecture des événements).
4. Dicter « rappelle-moi d'appeler Koné demain à 9 h », montrer la fiche, Valider, puis montrer l'événement créé dans Google Agenda (écriture).
5. Ouvrir la fiche, modifier l'heure, puis supprimer l'événement (modification et suppression).
6. Enregistrer un court compte rendu et montrer le fichier dans le dossier Drive « Consigne - Enregistrements » (`drive.file`).
