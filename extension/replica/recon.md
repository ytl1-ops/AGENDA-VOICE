# Reconnaissance Replica : « Passerelle », aide à la prise en main des applis web par Claude sur mobile

Salle blanche : seules des sources publiques ont été lues (pages d'aide, articles). Aucun code, nom, icône ni écran de l'extension Claude in Chrome n'est repris.

## 1. Cadre
- Référence de comportement : l'extension publique « Claude in Chrome » (lire une page, cliquer, taper, remplir des formulaires, raccourcis de consignes).
- Plateforme cible : téléphone Android de YORO (Tecno Camon 50 Pro) + Chrome sur ordinateur.
- Tranche retenue : la boucle « lire la page → Claude décide → exécuter les actions, pas à pas ».
- Public : un utilisateur non technique, applis visées Consigne et Google Agenda (et tout site web).

## 2. Sources
| Source | URL | Ce qu'on en tire |
|---|---|---|
| Aide Claude in Chrome | https://support.claude.com/en/articles/12012173-get-started-with-claude-in-chrome | Capacités publiques ; « not supported on other Chromium-based browsers or mobile devices » |
| Page produit | https://claude.com/chrome | Positionnement (panneau latéral, actions sur page) |
| État des extensions sur Android 2026 | https://extensionbooster.net/blog/chrome-extensions-android-2026-what-works-guide/ | Chrome Android : aucune extension ; Kiwi fermé en 2025 ; Firefox Android : oui (officiel) ; Edge Canary : expérimental |
| Fermeture de Kiwi | https://www.androidauthority.com/kiwi-browser-shutting-down-3519510/ | Kiwi n'est plus une option |
| Firefox Android, modules depuis un fichier | https://discourse.mozilla.org/t/is-add-on-loading-from-file-possible-in-firefox-for-android-139-0-4/144353 | Installation depuis un fichier : menu de débogage, module signé exigé sur la version stable |

## 3. Écrans (S)
| ID | Écran | Rôle | Composants | États |
|---|---|---|---|---|
| S01 | Bouton d'ouverture | Ouvrir/fermer le panneau | icône barre d'outils (ordi), menu Modules (Firefox), favori-script (Chrome mobile) | fermé, ouvert |
| S02 | Onglet Lire | Numéroter les éléments de la page et produire une fiche texte pour Claude | pastilles numérotées, aperçu, boutons Copier / Partager | vide, rempli, page sans éléments |
| S03 | Onglet Agir | Coller la réponse de Claude, voir les étapes, les exécuter | zone de texte, liste d'étapes, Pas à pas, Tout lancer | vide, plan invalide, en cours, étape sensible en attente, fini, erreur |
| S04 | Onglet Raccourcis | Ajout rapide dans Google Agenda, copier la sélection, ouvrir Consigne | mini-fiche, liens | vide, rempli |

## 4. Parcours (F)
- F01 Faire remplir une fiche par Claude : S01 → S02 (Copier) → appli Claude (coller, demander) → S03 (coller la réponse) → Pas à pas. 6 touchers.
- F02 Ajouter un RDV vite : S01 → S04 → Ouvrir dans Google Agenda → Enregistrer. 4 touchers.
- F03 Relire après une action : S03 étape « lire » → S02 mis à jour → recopier vers Claude.
- Cas limites : la page change après un clic (numéros recalculés à chaque lecture), étape sensible (supprimer, payer, envoyer) bloquée jusqu'au toucher, changement de page (le plan s'arrête).

## 5. Composants
Pastille numérotée (normale, surlignée) ; feuille du bas mobile (ouverte/réduite) ; carte d'étape (à faire, en cours, faite, erreur, sensible) ; bouton principal/secondaire.

## 6. Modèle de données (déduit)
- Élément : n°, type (champ, bouton, lien, case, liste, onglet), libellé, valeur. Confiance forte.
- Plan : liste d'étapes {action, cible (n° ou « libellé »), valeur}. Format inventé ici, en français.

## 7. Ce qui ne peut pas être reproduit
- Contrôle direct du navigateur du téléphone par Claude à distance : Claude in Chrome passe par le débogueur de Chrome ordinateur, inexistant sur Chrome Android. Ici, c'est la personne qui fait l'aller-retour (copier/coller ou Partager).
- Captures d'écran automatiques, sessions programmées, connexion au compte Claude : hors périmètre.
- Publication sur un store : exclue par la demande.

## 8. Taille
S (un week-end). Points durs : remplir des champs d'applis modernes (React, Google) pour que la saisie soit prise en compte ; la sécurité des pages Google (Trusted Types) qui interdit d'injecter du HTML ; l'installation sur Android sans store.

## Résumé
- Boucle : lire la page → Claude écrit un plan → exécuter pas à pas.
- 4 écrans, 3 parcours.
- Plus dur : saisie fiable dans les applis modernes, contraintes de sécurité Google, installation Android.
- Hors périmètre : pilotage à distance sans la personne, store.
- Suite : construction (replica-build).
