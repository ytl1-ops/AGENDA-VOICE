# Journal de construction (replica-build)

- 11 déc. 2026 : S01 à S04 construits dans `passerelle/passerelle.js` (un seul fichier, panneau en Shadow DOM, aucun innerHTML pour passer la protection Trusted Types des pages Google).
- Tests (Chromium, 360 px, mobile) : lecture de 7 éléments, plan de 7 étapes exécuté (champ contrôlé type React, liste, case, case ARIA, zone éditable, bouton), étape « Supprimer » bloquée jusqu'à l'accord. Page sous CSP stricte + Trusted Types : panneau affiché et stylé.
- Extension chargée dans Chromium (service worker `fond.js`) ; injection testée.
- Non testé ici : vrai Google Agenda (compte requis), Chrome Android réel, Firefox Android (signature Mozilla requise).
