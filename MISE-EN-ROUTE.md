# Mise en route hors de Claude

Consigne fonctionne seule, sans Claude : elle parle directement à Google Agenda et Google Drive avec votre compte Google, et utilise la dictée de Chrome. Compter 10 minutes, une seule fois.

## 1. Créer l'identifiant Google (une fois)

1. Ouvrir <https://console.cloud.google.com> avec votre compte Google, puis créer un projet (nom libre, par exemple « Consigne »).
2. Menu « API et services », puis « Bibliothèque » : activer **Google Calendar API** et **Google Drive API**.
3. « Écran de consentement OAuth » : type **Externe**, nom d'application « Consigne », votre e-mail en contact. Dans « Utilisateurs test », ajoutez votre adresse Google (tant que l'application reste en mode Test, vous seul pouvez vous connecter, ce qui est voulu).
4. « Identifiants », puis « Créer des identifiants », puis **ID client OAuth**, type **Application Web**.
   - Origines JavaScript autorisées : `https://ytl1-ops.github.io`
   - URI de redirection autorisés : `https://ytl1-ops.github.io/AGENDA-VOICE/` (exactement, majuscules et barre finale). Depuis la version 11, la connexion passe d'abord par une fenêtre Google qui n'a besoin que de l'origine ci-dessus ; l'URI ne sert qu'à « Autre méthode (redirection) ».
5. Copier l'ID client (il finit par `.apps.googleusercontent.com`). Ce n'est pas un secret.

## 2. Ouvrir Consigne sur le téléphone

1. Ouvrir <https://ytl1-ops.github.io/AGENDA-VOICE/> dans **Chrome** (Android).
2. Menu, puis Connexions : coller l'ID client, toucher « Se connecter avec Google », accepter. Google affiche un avertissement « application non validée » tant que l'écran de consentement est en mode Test : choisir « Continuer » (c'est votre propre application).
3. Menu Chrome (trois points), puis « Installer l'application » : Consigne apparaît sur l'écran d'accueil.
4. Connexions, puis « Activer les notifications » pour les rappels de la page.

La session Google dure 1 heure ; ensuite, Connexions, puis « Reconnecter Google » (un toucher).

## 3. Passer l'application à quelqu'un d'autre

Chaque personne utilise **son propre compte Google** et voit **son propre agenda** : rien n'est partagé, aucun serveur ne stocke de données.

1. Pour ne plus coller l'ID client : ouvrir `config.json` dans le dépôt (icône crayon sur GitHub), mettre votre ID client entre les guillemets, enregistrer. Toute personne qui ouvre l'adresse est alors prête à se connecter.
2. Dans Google Cloud, « Écran de consentement OAuth », « Utilisateurs test » : ajouter l'adresse Google de la personne (100 personnes maximum tant que l'application n'est pas validée par Google).
3. Dans Consigne, Connexions, « Passer l'application à quelqu'un » : copier le lien ou l'envoyer par WhatsApp. La personne l'ouvre dans Chrome (Android), se connecte, puis installe l'application.

Au-delà de 100 personnes, il faut faire valider l'application par Google (procédure officielle, plusieurs semaines).

## Ce qui change par rapport à la version Claude

| | Dans Claude | Hors Claude |
|---|---|---|
| Google Agenda et Drive | connecteurs Claude | API Google directes (même rendu) |
| Dictée | dictée Claude | dictée de Chrome (réseau nécessaire) |
| Résumé, décisions, actions | analyse par l'IA | analyse simple sur l'appareil : repère dates, heures, appels et rendez-vous, résume moins finement |
| Alertes | notification Google Agenda | idem (Google Agenda sur le téléphone) |

Les rappels de l'application Google Agenda restent la référence : ils arrivent même téléphone verrouillé. Les notifications de Consigne ne sont qu'un complément quand la page est ouverte.

## Confidentialité

L'ID client est le seul réglage, stocké dans votre navigateur. Le jeton Google est gardé dans le navigateur (localStorage) pendant une heure. Drive : seul le dossier « Consigne - Enregistrements » créé par Consigne est accessible (portée `drive.file`). Aucun serveur intermédiaire.

## Limite : « temps réel » entre plusieurs personnes

Chacun utilise Consigne de son côté, en temps réel (dictée, inscription immédiate dans son Google Agenda). Il n'y a pas de transcription partagée en direct entre deux téléphones : cela demanderait un serveur, que cette version n'utilise volontairement pas. Pour partager un compte rendu, utiliser les boutons de partage (WhatsApp, e-mail, lien Drive).

## Si la connexion Google bloque (ex. « redirect_uri_mismatch »)

Consigne fonctionne aussi **sans connexion Google** :

1. Menu, **Connexions**, puis **Continuer sans connexion** (ou fermez simplement l'écran).
2. Dictez ou écrivez une consigne, vérifiez la fiche, touchez **Valider**.
3. Touchez **Ouvrir dans Google Agenda** : Google Agenda s'ouvre avec l'événement pré-rempli, touchez **Enregistrer**.
4. Après un enregistrement avec plusieurs actions : un bouton par action, ou **Tout en un fichier .ics** (rappels inclus).
5. Les enregistrements se gardent sur le téléphone ; **Télécharger .txt** les range dans Téléchargements.

La connexion Google directe reste disponible dans Connexions et reprend la main dès qu'elle fonctionne.
