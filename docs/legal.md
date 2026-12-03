# Conditions d'utilisation et politique de confidentialité — note de chantier

> Source de vérité : le code (`index.html` : overlay `#legal-overlay` et script « CONDITIONS D'UTILISATION ET CONFIDENTIALITÉ » ; `style.css` ; clés `legal*` et `aboutDisclaimer` de `js/translations.js`) et le fichier `legal.txt`. État : 0.9.30-beta.22.

## 1. Décisions
- **Un seul document** « Conditions d'utilisation et politique de confidentialité », dans `legal.txt` (racine). Trois blocs FR / EN / NL repérés par les lignes `==== FR ====`, `==== EN ====`, `==== NL ====`. Le **français fait foi** ; EN et NL sont des traductions automatiques informatives. Dix points numérotés, identiques dans les trois langues.
- **Affichage** : overlay plein écran dans l'app (bouton ✕ en haut à droite, barre FR | EN | NL, ouverture sur la langue de l'app). Le texte est lu avec `fetch('legal.txt?t=…', { cache: 'no-store' })` et affiché en `textContent` (jamais `innerHTML`). **Hors ligne : message d'erreur seul** (`legalError`).
- **`legal.txt` n'est pas dans `ASSETS_TO_CACHE`** : il se met à jour sans nouvelle version de l'app (même principe que `messages.json`). Écarter une page séparée : recharger l'app ferait perdre le contexte (alertes locales).
- **Liens** : deux `<a class="legal-link">` à la fin du texte « À propos » (`aboutDisclaimer`, 3 langues). Un seul écouteur de clic délégué sur `#about-disclaimer`, car son `innerHTML` est recréé à chaque changement de langue.
- **Acceptation** : « L'utilisation de cette application implique l'acceptation du texte de la section « À propos » et des conditions d'utilisation. La politique de confidentialité vous informe sur le traitement des données de l'application, y compris ses limites. » La politique de confidentialité **informe** (art. 13 RGPD) : on ne la fait pas « accepter » (bases légales : exécution du service demandé, intérêt légitime ; aucun consentement n'est invoqué). Pas d'écran bloquant : l'acceptation passe par le message `welcome-v2` (bouton « J'ai compris ») (voir `docs/messages-json.md`, §5).
- Droit belge, réclamation auprès de l'APD (ou de l'autorité du pays de l'utilisateur). Ni e-mail ni pseudo dans le document (ils sont dans les Réglages). Pas de réglage d'opt-out GoatCounter.

## 2. Pistes écartées
- Version longue de type TONND (6 sections) : trop lourde pour une petite application amateur.
- Page HTML ou `.md` séparée ; écran d'acceptation bloquant ; un fichier par langue.
- Faire « accepter » la politique de confidentialité (voir §1).

## 3. Pièges
- **Le texte doit rester vrai** : il a été audité contre le code (hôtes contactés, contenu des envois, durée de conservation, effacement). Toute modification de ce qui est envoyé (GoatCounter, alertes serveur, nouveau service) impose de revoir les points 3, 4 et 7 **dans les trois langues**. Exemples : réactiver l'envoi des libellés personnalisés dans GoatCounter rendrait le point 4 faux.
- Ne pas ajouter `legal.txt` à `ASSETS_TO_CACHE` ; ne pas modifier les lignes repères ; garder les dix points dans les trois langues.
- Encodage du `.txt` : à contrôler (accents) sur chaque hébergeur (Cloudflare, GitHub Pages) et pour le lien « brut » du README.
- Le bouton retour d'Android ne ferme pas l'overlay (comme les autres overlays : pas de `pushState`).
- Après une mise à jour sans changement de `CACHE_NAME`, les installations gardent l'ancien `aboutDisclaimer` (`translations.js` est en cache) alors que `legal.txt` est immédiat : bumper la version quand la phrase d'« À propos » change.

## 4. État et suite
- Fait : texte final FR/EN/NL, overlay, liens, `welcome-v2` préparé (inactif).
- Reste (voir `docs/TODO.md`) : relecture juridique (compétence des tribunaux, « le français fait foi » pour les néerlandophones), relecture du NL par un néerlandophone, contrôle de l'encodage, activation de `welcome-v2`.
