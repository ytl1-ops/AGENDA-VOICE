# Passerelle Consigne

Elle garde vos clés IA sur un serveur : les utilisateurs de l'appli n'ont qu'un code d'accès, jamais votre clé.

## Mise en place (une fois, sur ordinateur)
1. Compte Cloudflare gratuit, puis `npm i -g wrangler` et `wrangler login`.
2. Dans ce dossier : `wrangler deploy`. L'adresse obtenue ressemble à `https://consigne-passerelle.VOTRE-COMPTE.workers.dev`.
3. Clés (saisies par vous, dans votre terminal, jamais dans une discussion) :
   `wrangler secret put GEMINI_KEY`, puis `GROQ_KEY`, `ANTHROPIC_KEY`, `OPENAI_KEY` (au moins une).
4. Codes d'accès : `wrangler secret put ACCESS_CODES` avec par exemple
   `{"x7Kp-Awa-2026":{"name":"Awa","daily":40},"m9Qd-Kone-2026":{"name":"Koné","daily":40}}`
   (inventez des codes longs et aléatoires ; `daily` = demandes par jour, appliqué si le KV `QUOTA` est créé).
5. Dans l'appli : Menu, Paramètres, « Passerelle ». Collez l'adresse et un code, puis « Tester ».
   Ou envoyez un lien d'invitation : `https://ytl1-ops.github.io/AGENDA-VOICE/#gw=ADRESSE&code=CODE`

## Sécurité
- Un code par personne : vous retirez un accès en le supprimant de ACCESS_CODES.
- Seule l'origine `https://ytl1-ops.github.io` est autorisée par défaut (variable ALLOWED_ORIGINS).
- Limite : l'appli n'accepte que des adresses `*.workers.dev`.
- La transcription audio ne passe pas encore par la passerelle (dictée du téléphone uniquement).
