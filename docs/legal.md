# Conditions d'utilisation et politique de confidentialité — note de chantier

> Source de vérité : le code (`index.html` : overlay `#legal-overlay` et script « CONDITIONS D'UTILISATION ET CONFIDENTIALITÉ » ; `style.css` ; clés `legal*` et `aboutDisclaimer` de `js/translations.js`) et le fichier `legal.txt`. État : 0.9.30-beta.23.

## 1. Décisions
- **Un seul document** « Conditions d'utilisation et politique de confidentialité », dans `legal.txt` (racine). Trois blocs FR / EN / NL repérés par les lignes `==== FR ====`, `==== EN ====`, `==== NL ====`. Le **français fait foi** ; EN et NL sont des traductions automatiques informatives. Dix points numérotés, identiques dans les trois langues.
- **Affichage** : overlay plein écran dans l'app (bouton ✕ en haut à droite, barre FR | EN | NL, ouverture sur la langue de l'app). Le texte est lu avec `fetch('legal.txt?t=…', { cache: 'no-store' })` et affiché en `textContent` (jamais `innerHTML`). **Hors ligne : message d'erreur seul** (`legalError`).
- **`LICENSE` s'ouvre dans le même overlay** : un lien « licence » (`data-doc="license"`) à la fin d'« À propos » appelle `openLegalOverlay('license')` (titre `legalLicenseTitle`). La barre FR | EN | NL **masque les langues absentes** du fichier.
- **`legal.txt` n'est pas dans `ASSETS_TO_CACHE`** : il se met à jour sans nouvelle version de l'app (même principe que `messages.json`). Écarter une page séparée : recharger l'app ferait perdre le contexte (alertes locales).
- **Liens** : deux `<a class="legal-link">` à la fin du texte « À propos » (`aboutDisclaimer`, 3 langues). Un seul écouteur de clic délégué sur `#about-disclaimer`, car son `innerHTML` est recréé à chaque changement de langue.
- **Acceptation** : « L'utilisation de cette application implique l'acceptation du texte de la section « À propos » et des conditions d'utilisation. La politique de confidentialité vous informe sur le traitement des données de l'application, y compris ses limites. » La politique de confidentialité **informe** (art. 13 RGPD) : on ne la fait pas « accepter » (bases légales : exécution du service demandé, intérêt légitime ; aucun consentement n'est invoqué). Pas d'écran bloquant : l'acceptation passe par le message `welcome-v2` (bouton « J'ai compris ») (voir `docs/messages-json.md`, §5).
- Droit belge, réclamation auprès de l'APD (ou de l'autorité du pays de l'utilisateur). Ni e-mail ni pseudo dans le document (ils sont dans les Réglages). Pas de réglage d'opt-out GoatCounter.

## 2. Licence (fichier `LICENSE`, beta.23)
- Même structure que `legal.txt` : blocs `==== FR ====` / `==== EN ====`, le **français fait foi**, l'anglais est une traduction automatique informative. **`LICENSE` ne contient que FR + EN**, alors que **`legal.txt` contient toutes les langues de l'app** (FR fait foi, les autres traduites automatiquement à titre informatif). Nouvelle langue dans l'app : ajouter son bloc dans `legal.txt` ; `LICENSE` n'a pas besoin de la suivre.
- Propriétaire « tous droits réservés » aujourd'hui, **GPL-3.0-or-later** après la date de transition (2 ans après le dernier commit ou tag sur `main` ou `dev`). Chaque publication repousse la date.
- **Usage autorisé** (point 4) : les utilisateurs peuvent utiliser l'application gratuitement, à titre personnel, via les sites officiels indiqués dans le dépôt (sinon le « toute utilisation interdite » du point 2 contredirait `legal.txt`). L'auteur ne revendique aucun droit sur les données saisies ni sur les exports.
- Composants tiers (Chart.js, inapp-spy : MIT) hors licence ; nom et icônes non concédés ; contributions utilisables par l'auteur.
- **Données et exports** (point 4) : l'auteur ne revendique aucun droit de **propriété ni d'exploitation**, « sans préjudice de la demande de mention de PacingCount prévue au point 9 ». (« Aucun droit » seul était trop large ; ne pas parler de « droit de citation », qui désigne en droit d'auteur l'exception de citation, autre chose.)
- **Graphiques et visualisations** (point 8) : créations de PacingCount. Usage personnel non commercial libre (par exemple avec son médecin) ; reproduction non commerciale (recherche, enseignement, information) permise **avec mention de PacingCount** ; le reste (commercial, intégration dans un autre produit) sur autorisation. **Décision : pas d'accord préalable exigé**, pour ne pas bloquer si l'auteur est trop malade pour répondre. Réserves : la protection d'auteur de graphiques en partie fonctionnels est incertaine, et après la date de transition le code qui les dessine est sous GPL.
- **Recherche** (point 9) : simple **demande** de mentionner PacingCount, « au titre de la bonne pratique scientifique », y compris quand les utilisateurs partagent eux-mêmes leurs données aux chercheurs. Ce n'est pas une obligation opposable aux chercheurs pour les données (pas de droit sur celles-ci) ; l'obligation de mention n'existe que pour la reproduction des graphiques (point 8). `legal.txt` point 9 en reprend l'essentiel (« est priée de le mentionner »). Idée non réalisée : un fichier `CITATION.cff`.
- **Branche `main`** : on peut y copier `legal.txt` et `LICENSE` seuls depuis `dev` (`git checkout dev -- legal.txt LICENSE`) sans fusionner `dev`. Attention : `main` n'a pas encore les alertes avec serveur décrites dans `legal.txt` (sur-information sans danger).
- Droit belge, comme `legal.txt`. Une clause de droit applicable ne protège pas d'une copie à l'étranger : le levier concret est la demande de retrait (DMCA ou équivalent) auprès de l'hébergeur.
- Pièges : ne plus mettre de numéro de version ni de date dans `LICENSE` ; `LICENSE` (sans extension) est lu par `fetch` comme `legal.txt` : à contrôler sur le site déployé ; l'en-tête d'`index.html` doit rester cohérent avec lui.

## 3. Pistes écartées
- Version longue de type TONND (6 sections) : trop lourde pour une petite application amateur.
- Page HTML ou `.md` séparée ; écran d'acceptation bloquant ; un fichier par langue.
- Faire « accepter » la politique de confidentialité (voir §1).

## 4. Pièges
- **Le texte doit rester vrai** : il a été audité contre le code (hôtes contactés, contenu des envois, durée de conservation, effacement). Toute modification de ce qui est envoyé (GoatCounter, alertes serveur, nouveau service) impose de revoir les points 3, 4 et 7 **dans les trois langues**. Exemples : réactiver l'envoi des libellés personnalisés dans GoatCounter rendrait le point 4 faux.
- Ne pas ajouter `legal.txt` à `ASSETS_TO_CACHE` ; ne pas modifier les lignes repères ; garder les dix points dans les trois langues.
- Encodage du `.txt` : à contrôler (accents) sur chaque hébergeur (Cloudflare, GitHub Pages) et pour le lien « brut » du README.
- Le bouton retour d'Android ne ferme pas l'overlay (comme les autres overlays : pas de `pushState`).
- Après une mise à jour sans changement de `CACHE_NAME`, les installations gardent l'ancien `aboutDisclaimer` (`translations.js` est en cache) alors que `legal.txt` est immédiat : bumper la version quand la phrase d'« À propos » change.
- **Partage du JSON** (0.9.31-beta.2) : le fichier passe par la feuille de partage du système, destination choisie par l'utilisateur ; l'application n'envoie rien elle-même. Les événements GoatCounter `share-json` et `share-json-failed` (0.9.31-beta.3) sont de simples compteurs d'usage (point 4) ; le fichier partagé est nommé `….json.txt` (Chrome refuse le type JSON). Le rappel de sauvegarde ne sauvegarde rien seul (point 3 : « L'application ne fait pas de sauvegarde automatique »).

## 5. État et suite
- Fait : texte final FR/EN/NL, overlay, liens, `welcome-v2` préparé (inactif).
- Reste (voir `docs/TODO.md`) : relecture juridique (y compris `LICENSE`) (compétence des tribunaux, « le français fait foi » pour les néerlandophones), relecture du NL par un néerlandophone, contrôle de l'encodage, activation de `welcome-v2`.
