# Mise en route hors de Claude

Consigne fonctionne seule, sans Claude : elle parle directement à Google Agenda et Google Drive avec votre compte Google, et utilise la dictée de Chrome. Compter 10 minutes, une seule fois.

## 1. Créer l'identifiant Google (une fois)

1. Ouvrir <https://console.cloud.google.com> avec votre compte Google, puis créer un projet (nom libre, par exemple « Consigne »).
2. Menu « API et services », puis « Bibliothèque » : activer **Google Calendar API** et **Google Drive API**.
3. « Écran de consentement OAuth » : type **Externe**, nom d'application « Consigne », votre e-mail en contact. Dans « Utilisateurs test », ajoutez votre adresse Google (tant que l'application reste en mode Test, vous seul pouvez vous connecter, ce qui est voulu).
4. « Identifiants », puis « Créer des identifiants », puis **ID client OAuth**, type **Application Web**.
   - Origines JavaScript autorisées : `https://ytl1-ops.github.io`
   - Pas d'URI de redirection nécessaire.
5. Copier l'ID client (il finit par `.apps.googleusercontent.com`). Ce n'est pas un secret.

## 2. Ouvrir Consigne sur le téléphone

1. Ouvrir <https://ytl1-ops.github.io/agenda-voice/> dans **Chrome** (Android).
2. Menu, puis Connexions : coller l'ID client, toucher « Se connecter avec Google », accepter. Google affiche un avertissement « application non validée » tant que l'écran de consentement est en mode Test : choisir « Continuer » (c'est votre propre application).
3. Menu Chrome (trois points), puis « Installer l'application » : Consigne apparaît sur l'écran d'accueil.
4. Connexions, puis « Activer les notifications » pour les rappels de la page.

La session Google dure 1 heure ; ensuite, Connexions, puis « Reconnecter Google » (un toucher).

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
