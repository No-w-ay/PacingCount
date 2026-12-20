# TODO — PacingCount

> Liste unique et à jour. Mise à jour : 2026-12-16 (0.9.30-beta.28). Les détails d'un chantier sont dans sa note (`docs/evolution.md`, `docs/notes-events.md`, `docs/installation.md`, `docs/optimisation-stockage-performance.md`, `docs/alertes-serveur.md`, `docs/legal.md`, `docs/demarrage.md`). Les conventions techniques sont dans `docs/CONVENTIONS.md`.
> Le dépôt est public : n'y écrire rien de personnel.

## Prochaine release : 0.9.31-beta.1 (plan validé le 2026-12-16, rien de codé)

Version à numéro propre (hypothèse de travail `0.9.31-beta.1`, à confirmer). Petites passes testables, une version par passe de code livrée.
1. **Passe 0 — documentation seule** (ce plan ; ni `APP_VERSION` ni `CACHE_NAME`).
2. **Passe 1 — nettoyages cosmétiques** : **faite en 0.9.31-beta.1** (à tester ; voir « Fait récemment »).
3. **Passe 2 — rappel de sauvegarde** : **faite en 0.9.31-beta.2** (à tester sur appareil ; corrigée en beta.3 ; modal refondu en beta.4 ; palette des boutons et bouton « Sauvegarder » en beta.5 ; voir `docs/sauvegarde-export-import.md`).
4. **Passe 3 — aide contextuelle** : message « couvrir les 24 h » (types de périodes, profils personnalisés compris) + info (i) sur la page Mesure (voir « Ergonomie / look »). À cadrer avant de coder.
5. **Passe 4 — écrasement de périodes** : mise en évidence à la création / modification manuelle (voir « Ergonomie / look »).
6. **Passe 5 — légal et `welcome-v2`** : mise en page de `legal.txt` et `LICENSE`, réécriture courte de `welcome-v2` (conditions et acceptation seulement), puis activation (procédure : `docs/messages-json.md` § 5), seulement après publication de l'app et de `legal.txt` sur `main`. Relecture finale par l'auteur avant publication.

- **Règles de version** : changement de la phrase d'« À propos » (`aboutDisclaimer`, dans `js/translations.js`, mis en cache) → incrémenter ; seule mise en page de `legal.txt` / `LICENSE` (hors `ASSETS_TO_CACHE`) → rien à incrémenter.
- **Décisions du 2026-12-16** : la relecture juridique n'est **pas** une condition pour activer `welcome-v2` ; le test iOS des alertes **ne bloque pas** la release ; la relecture EN/NL reste un point général, peut rester ouverte ; mode « serveur pur » conservé tel quel (mode développeur) ; toast conditionnel après l'enregistrement d'une alerte : plus tard, si besoin.
- **À cadrer, non décidé** : faire découvrir « Réveil serveur autorisé » aux anciens utilisateurs restés en « Hors ligne » (voir « Alertes de périodes », dernier sous-point).
- **Reporté** : durcissement de sécurité (Eruda, avertissement mode dev, phrase de confiance, R9, CSP), `STORAGE_WARN_RATIO`, police Lora, import / export (R6 à R11), séquence de démarrage lot 2, stockage et performance.

## En investigation

- **Notifications Chrome non voulues dans la PWA installée** — 2 tests :
  1. Désactiver temporairement l'enregistrement du SW (commenter `navigator.serviceWorker.register('./sw.js')` dans `index.html`), utiliser l'app normalement pendant une journée. Si la notification disparaît, le SW est en cause.
  2. Si le SW est en cause, le réactiver mais commenter `self.skipWaiting()` et `self.clients.claim()` dans `sw.js` (activation immédiate et prise de contrôle de tous les clients : suspects). *Note : `skipWaiting()` est déjà désactivé dans `install` ; `clients.claim()` reste actif dans `activate`.*
- **`messages.json` : anciens messages `update` (parfois bloquants) affichés** — cause : une ancienne copie du fichier (état du 16-17 août) resservie par une couche de cache non identifiée, hors du code de l'app. Correctifs beta.30 (`?t=` + `no-store`) et beta.31 (règle des 7 jours). Voir `docs/messages-json.md`. À surveiller sur les prochaines mises à jour : lire `JSON.parse(localStorage.getItem('messagesFetchDiag'))` si un message anormal revient.
- **Évaluer le retrait de la trace `messagesFetchDiag` et de son alerte console** après quelques semaines sans anomalie.

## Court terme

- **Légal : points à examiner (idées, pas décidées)** : identité du responsable du traitement (pseudonyme + e-mail suffisent-ils, art. 13 RGPD ?) ; **héberger la police Lora soi-même** (Google Fonts transmet l'IP à Google ; aide aussi l'offline-first ; licence OFL) ; **registre des traitements** (art. 30 RGPD, document interne hors dépôt) ; stockage sur l'appareil (ePrivacy) ; statut si dons ou publicité un jour ; accord de recherche si partage de données. Voir aussi `docs/legal.md`.
- **Mise en page de `LICENSE` et `legal.txt`** : améliorer et uniformiser (titre clair en tête de chaque fichier ; même structure de blocs `==== FR ====` / `==== EN ====` / `==== NL ====` ; mêmes intertitres, numérotation et conventions de rédaction ; vérifier l'affichage dans l'overlay, y compris sans repères pour `LICENSE`). **Relecture finale par l'auteur** avant publication sur `main`. Voir `docs/legal.md`. **Prochaine release (passe 5)** ; pas d'incrément de version (fichiers hors `ASSETS_TO_CACHE`).
- **Conditions d'utilisation et confidentialité (beta.21, voir `docs/legal.md`)** : tester sur appareil (liens de « À propos », barre FR | EN | NL, ✕, hors ligne = message d'erreur seul) ; vérifier l'encodage de `legal.txt` (accents) sur Cloudflare et GitHub Pages, et le lien « brut » du README une fois `legal.txt` sur `main` ; **relecture juridique** (compétence des tribunaux, « le français fait foi » pour les néerlandophones) ; relecture du NL par un néerlandophone ; puis **activer `welcome-v2`** (procédure : `docs/messages-json.md` §5), seulement après publication de l'app et de `legal.txt`. *Décision du 2026-12-16 : la relecture juridique n'est pas une condition pour activer `welcome-v2` (prévu en passe 5 de la prochaine release) ; la relecture NL reste un point général.*
- **Types de périodes : couvrir les 24 h** : message rappelant que l'ensemble des types doit pouvoir couvrir toutes les activités sur 24 h, y compris dans les **profils personnalisés**. À voir : où l'intégrer dans l'UI pour que ce soit logique et peu envahissant (éditeur de types / profils ? aide contextuelle, voir « Ergonomie »). **Prochaine release (passe 3)**, avec l'info (i).
- **Panneau d'export sur mesure** : choix de la plage temporelle et des données (périodes, notes, événements…). Pourrait accompagner une **refonte du panneau d'export CSV partiel** actuel. Piste à évaluer : permettre aussi de **supprimer** des données choisies (même sélecteur) ; sujet sensible, à cadrer avec garde-fous (export de secours proposé avant, confirmation chiffrée).
- **Événements GoatCounter de la première publication** : ne pas multiplier les types ; « Malade » est inactif par défaut (donc aucun `Daily-event-2` tant qu'un utilisateur ne l'active pas — pas d'interface pour l'instant).
- **Détail des éléments invalides à l'import** (idée, avec [+] sous « N élément(s) ignoré(s) ») : à reconsidérer lors d'une évolution de la structure du fichier. Les anciens fichiers de test (MPE 3 états → présence, `malade` → `sick`) donnent des éléments invalides : **aucune conversion**, ce sont des données de test.
- Couleur du bouton Exporter incohérente : bleu dans Historique, jaune ailleurs (modals). Pas encore de décision.
- **Réévaluer `STORAGE_WARN_RATIO = 0.90`** (toast à 4,5 Mo : marge de réaction courte). Voir `docs/optimisation-stockage-performance.md`.

## Chantier : séquence de démarrage (lot 1 codé, lot 2 à évaluer)

- **Vérifier la robustesse et les priorités de tout ce qui se passe au lancement** : migration et lecture du stockage, service worker et mises à jour, messages JSON, splash d'installation, toasts, vérification du stockage, rattrapage et reprogrammation des alertes, changement de jour, télémétrie. Dégrossissage fait (cartographie, 9 principes de priorité, constats C1 à C10, questions ouvertes, plan) : **`docs/demarrage.md`**. Points saillants à confirmer : fetch de `messages.json` sans délai maximal qui peut retarder splash et toasts ; échec du fetch mémorisé pour toute la session ; « fait » écrit avant « montré » ; pas de rattrapage d'alertes au démarrage à froid ; « vérification du stockage » limitée à la taille du localStorage. Chantier **scindé en deux lots** (détails : `docs/demarrage.md` § 8) :
  - **Lot 1 (beta.25, codé)** : contrôle automatique de mise à jour au retour au premier plan (jour calendaire suivant ET ≥ 12 h, décalage 5 s, en mémoire, garde « interface occupée »), pour que les apps jamais redémarrées (~5 % des utilisateurs, restés en 0.9.28-beta.54) détectent les versions suivantes. **Livré (beta.28) et testé sur appareil** : retour visible avec changement de jour (beta.26), garde modale avec `alertModal` ouvert (beta.27), `update` affiché sans rechargement. Reste non testé sur appareil (harnais seulement) : contrôle quand un SW est **déjà** en attente.
  - **Lot 2 (pas urgent, à évaluer selon l'usage)** : **en tête : drapeau « message en attente »** (aujourd'hui un message bloqué par une modale n'est représenté que le lendemain) ; règle des 7 jours en jours calendaires ; délai maximal du fetch et échec non mémorisé ; « vu » écrit à l'affichage ; rattrapage d'alertes au démarrage à froid ; indicateur persistant sur « Vérifier mise à jour » ; rechargement doux après >24 h ; matrice de scénarios.

## Moyen terme

- **Revoir la section « détails chiffrés »** (`js/results.js`) pour une meilleure présentation : vue Résultats (couleurs pour les totaux…), durée moyenne et durée max d'une période active, petit graphe empilé du temps passé dans les périodes selon leur durée (0-20 % ; 20-40 % ; … > 100 %, 5 zones, Tmax à définir).
- **Alertes de périodes** :
  - **alertes serveur (Web Push, Cloudflare)** : POC validée sur Android en beta.2 (voir `docs/alertes-serveur.md`). Reste : tests longs (1 h, téléphone verrouillé, app fermée) et iOS ; bilan ; ~~extraction `js/alerts*.js`~~ (fait, beta.3) ; ~~réglage de mode~~ (beta.10) ; ~~`pushsubscriptionchange`~~ et ~~limitation par appareil~~ (beta.12) ; période démarrée hors ligne ; limitation par IP ; confirmer les hôtes push Apple / Microsoft ; sauvegarder la clé privée VAPID (gestionnaire de mots de passe) ;
  - ~~interface des ensembles de types~~ **faite en 0.9.30-beta.7** (pastilles, récapitulatif sur deux lignes, confirmation de doublon) ; à valider sur appareil ; troncature des noms longs : à revoir seulement si nécessaire. Logique des ensembles et textes : beta.5 ; règle d'affichage `playDueWaves()` et tolérance 60 s : beta.6 ;
  - calibrer la tolérance de 60 s d'après les retards réels journalisés ;
  - intégration serveur (plan dans IndexedDB : beta.8 ; fichier partagé, règle unique et registre copié dans IndexedDB : beta.9 ; **trois modes, push traité par le SW d'après le plan, indicateur de synchronisation, repli Wake Lock en mixte : beta.10, à tester sur appareil** ; beta.11 : correctif d'affichage des modes ; **beta.12 : icônes d'état, état de synchronisation partagé page/SW, numéro de séquence (Worker), remise à jour par le SW, `pushsubscriptionchange`, limite 30 appels/h par appareil — Worker à redéployer avant la page, fait côté développeur (à confirmer) ; relecture EN/NL des textes des trois modes (traduits par Claude)** ; **beta.13-18 : cadre « Mode des alertes » refait (compact, texte et conditions du mode choisi, icônes SVG, mode choisissable même non fonctionnel, voir `docs/alertes-serveur.md` §7), à tester sur appareil** ; reste : validation du *show-then-close* sur appareils dont iOS, règle de limitation par IP côté Cloudflare (à vérifier sur l'offre gratuite), à tester sur appareil), voir `docs/alertes-serveur.md` §7 ;
  - **traité en beta.18 pour la création, la modification et la réactivation d'une alerte (règle `armedAt`, voir `docs/alertes-serveur.md` §9 point 8)** ; restent non couverts : import, console, suppression d'un type de l'ensemble. Description d'origine :
  - **test à faire quand le code sera quasi mûr (derniers ajustements)** : comportement sur des séquences très anciennes ou des vagues jamais jouées (ex. combinaison créée par la console sur un ensemble de types, ou alerte créée / modifiée alors que la séquence a déjà dépassé ses seuils) : toutes les vagues passées sont « dues » et donneraient un rattrapage absurde (durées de plusieurs milliers de minutes) au prochain retour visible. Piste à évaluer alors (non codée) : marquer ces vagues comme passées (« ignorées ») quand la programmation vient d'une action de l'utilisateur, pas d'un retour visible ou d'un démarrage. À cerner d'abord, pas de correctif précipité ;
  - **finalisation de la logique (à cadrer avant de coder, puis à tester)** : (1) valider le *show-then-close* sur Android puis iOS, et choisir le repli si ça échoue ; (2) trancher le cas des séquences anciennes / vagues jamais jouées (voir ci-dessus) ; (3) période démarrée ou modifiée sans réseau : ce que l'utilisateur voit selon le mode (message d'avertissement dépendant du mode) ; (4) cohérence serveur / registre lors des changements de mode, de langue, de suppression ou désactivation d'alerte, d'arrêt d'enregistrement ; (5) horloge (changement d'heure d'été / d'hiver, horloge de l'appareil décalée) ; (6) permission retirée ou abonnement expiré après coup (l'icône d'état doit suivre) ; (7) calibrage de la tolérance de 60 s ; (8) à terme, décider si l'on garde les trois modes ou seulement local + mixte ;
  - **alertes, à mesurer / à ne pas oublier (beta.17)** : trafic réel du Worker sur le tableau de bord Cloudflare après déploiement (les chiffres de la doc sont des estimations) ; le test de joignabilité ne vérifie pas le service push du navigateur (seulement à la création de l'abonnement) ; **limites acceptées** et idées écartées listées dans `docs/alertes-serveur.md` §9 point 7 ; **politique de confidentialité et conditions d'utilisation : chantier à part** (FR d'abord, puis EN/NL ; relecture juridique ; décrire ce que reçoit le Worker : identifiant d'appareil aléatoire, adresse d'abonnement push, heures des alertes ; la phrase « Vos données restent sur votre téléphone » du README ne vaut plus pour les modes avec serveur) ; règle de livraison : l'id de `messages.json` devient `update-<APP_VERSION>` à chaque passe (voir `docs/messages-json.md`).
  - **plan de test avant publication (à faire quand la logique sera mûre)** : documenter dans `docs/tests-alertes.md` (tableau scénario / comment / attendu / où) en trois niveaux : vérifications automatiques dans Chromium (cohérence, heure d'été, états du cadre, Wake Lock), extraits de console pour les affichages sans appareil (ex. iOS en remplaçant `isIOSDevice` / `isPWAInstalled` ; plan et horaires voulus ; états de synchronisation), et 6 à 8 scénarios manuels Android au minimum. Pas de fonctions de test ajoutées à l'app.
  - accompagnement pas-à-pas pour configurer les notifications (détection auto OS / version iOS, guide d'installation, test guidé) en remplacement du message d'avertissement actuel à la création d'une alerte : **suppression prévue dans une passe dédiée**, après test du cadre « Mode des alertes » qui affiche déjà les conditions iOS / notifications / mode ; deux conseils à replacer (mode assombri après quelques instants, veille du téléphone sans alerte active) ; mention « fonctionnalité en développement » à trancher.
  - **état au 2026-12-13 (beta.28)** : tests Android validés (parcours 1 à 4 ; limites documentées dans `docs/alertes-serveur.md` §9 points 10 à 12). **À faire** : (1) test iOS par un testeur (procédure dans `docs/tests-alertes.md`) ; (2) ~~refaire sur Android après beta.28 : show-then-close et saisie dans le journal avec alerte en attente~~ **fait** (confirmé le 2026-12-16) ; (3) décider de la détection d'un échec d'affichage seulement si iOS ou l'usage le justifie (Android : refus déjà visible, la croix apparaît seule) ; (4) mode « serveur pur » masqué (`.dev-only`) : **décidé le 2026-12-16 : conservé tel quel** (visible en mode développeur seulement ; rien à faire côté code) ; (5) glissement du Wake Lock « plus de 10 min » : non reproduit, surveiller les logs `[scheduleAlerts] Wake Lock`. **Fait le 2026-12-13** : vérification de la production Cloudflare (Worker à jour, secrets, CORS 204 / 403, quotas très en dessous des limites : `docs/alertes-serveur.md` §9 point 13) ; texte du message de mise à jour rédigé (`messages.json`, id `update-0.9.30-beta.28`) ; règle de migration conservée (Hors ligne si une alerte existe, sinon Mixte). **Beta.28 publiée sur `main`.** Reste : test iOS (ne bloque pas la prochaine release) ; relecture EN/NL (point général, peut rester ouverte). **Idée future (non codée)** : toast conditionnel après l'enregistrement d'une alerte si le cadre « Mode des alertes » n'est pas « Fonctionnel ».
  - **Faire découvrir « Réveil serveur autorisé » aux anciens utilisateurs (idée à cadrer, constat du 2026-12-16)** : la majorité des anciens utilisateurs qui avaient des alertes hors ligne restent en mode « Hors ligne » après beta.28 (règle de migration : Hors ligne si une alerte existe, sinon Mixte). Pistes à comparer : (a) nudge **dans l'app**, conditionnel (mode local ET au moins une alerte active), affiché une fois, refus définitif possible (fonctionne hors ligne ; demande du code) ; (b) message JSON de type `info` (sans code, mais le JSON ne sait pas filtrer sur l'état de l'app : il s'adresserait à tout le monde) ; (c) quelques mots dans un message de bienvenue, à éviter si `welcome-v2` doit rester centré sur les conditions. **Contraintes** : jamais de bascule automatique (l'autorisation de notifications et l'abonnement se font dans le clic de l'utilisateur ; envoi de données décrit à `legal.txt` point 4) ; ton bienveillant, non insistant, sans culpabilisation ; vérifier le texte du message de mise à jour beta.28, qui présente déjà ce mode.
  - **suites possibles du cadre « Mode des alertes » (idées, non codées)** : reclasser les erreurs d'abonnement (`AbortError` mesuré en environnement de test, traité aujourd'hui comme « en attente », trompeur si permanent : voir `docs/alertes-serveur.md` §8) après mesure sur appareil (onglet privé de Chrome) ; condition « maintien de l'écran allumé disponible » en mode local ; adapter le cadre si l'on passe à deux modes.
- **Questions d'export** : export XLSX (écrit directement depuis les structures internes) ; `removeAccents()` dans `exportCSV()`.
- **Export rapport PDF : graphes et données par jours et graphe évolution** (voir aussi « Long terme », rapport pour partage médical).
- **Durcissement sécurité** (sans urgence ; le détail n'est pas dans le dépôt) : charger Eruda en version épinglée avec SRI (ou en copie locale) ; avertissement FR/EN/NL à l'activation du mode dev ; courte phrase de confiance pour les utilisateurs (l'app ne demande jamais de mot de passe, d'argent ni d'installer autre chose) ; terminer R9 (voir plus bas) ; CSP d'abord en `Report-Only` via un fichier `_headers` (Cloudflare Pages), testée sur `dev` ; vérifier le 2FA et la protection de `main` côté GitHub / Cloudflare.

## Import / export : points reportés (décidés « plus tard », beta.37)

Voir `docs/notes-events.md` § 4.2 et `docs/tests-import-export.md`.
- **R6 — CSV : retour arrière si le stockage est plein**, et message de succès affiché seulement après l'écriture réussie (le JSON a déjà son retour arrière). À faire après la première publication.
- **R8 — Longueur d'une note importée** : 80 caractères dans l'UI, 5 000 (`IMPORT_MAX_DAY_TEXT`) à l'import JSON. Trancher (tronquer à l'import ?).
- **R9 — Caractères spéciaux dans les libellés** : saisie libre à la main, mais caractères dangereux retirés à l'import (`sanitizeImportedLabel`, qui garde le texte entre balises : `<b>d'après</b>` devient « bd'après/b »). Objectif : des caractères utilisables et importables partout ; passe par un inventaire des points d'injection puis `escapeHtml` partout, avant de relâcher l'assainissement.
- **R10 — Export JSON compact ou indenté** : le fichier est compact (une ligne) ; l'indenter coûterait ≈ 50 % de taille (2 à 3 Ko sur un fichier de test), léger. À trancher.
- **R11 — CSV : type #5 inactif** accepté comme cible par défaut d'un type du fichier (toléré, sans avertissement).
- Remplacer ne normalise pas les chevauchements internes du fichier (O6) ; CSV : pas de filtre des périodes futures ; libellé CSV contenant une virgule (O11, colonnes décalées).
- **Système de messages JSON** — extensions futures : sondages (poll), déclencheurs événementiels (event/moment) . Éventuellement revoir le mode manuel (« Vérifier mise à jour ») pour y afficher aussi le texte du JSON. *Bon moment pour extraire `js/messages.js`.* Voir `docs/messages-json.md`.

## Chantier Évolution (terminé, raffinements possibles)

- **À tester sur appareil (beta.24)** : (1) Historique : mini-pastilles d'événements visibles avec la légende masquée, remontées de 3 px, sans toucher les labels de l'axe X (surtout avec 2 pastilles) ; (2) Évolution : palier et mode Y conservés après fermeture de l'app ; (3) date de fin : calé sur le dernier jour → redevient aujourd'hui à la réouverture (tester après minuit) ; reculé → conservée à la réouverture, remise à aujourd'hui au rechargement de l'app ; palier `tout` puis retour à un palier court.

- Bande de prévisualisation du swipe (`#evolution-xaxis-preview`, 33 px) plus basse que l'axe réel (`scale.height` 44 px) : un fragment de texte gelé (millésime) peut dépasser en haut pendant un geste ; ajuster si gênant.
- Retours d'usage à recueillir : sensibilité de la zone tactile de 120 px et du seuil de confirmation de 8 px ; valeurs par défaut (légende activée, `~5j` par défaut) ; test systématique des paliers annuels au-delà de 2 ans.
- Idées en réserve : pincement « à ancre » (un doigt fixe un bord) pour le palier `tout` ; marqueur de point isolé lui-même en pointillé ; marge de confort sur le clamp de navigation (calée sur le pas de graduation) si la fenêtre paraît abrupte.
- Non-régression à confirmer si pas déjà fait : renommer un type **actif** d'un profil de base doit toujours déclencher le `confirm()` (correctif `detectProfile()`).

## Chantier Notes & événements journaliers (en cours)

Voir `docs/notes-events.md`, § 3 et § 8. Tableau à défilement continu, panneau de note et mesures GoatCounter faits (beta.24 à 28).
- **Test d'usage réel** avec 2 types d'événements (couleurs, exclusion par polarity, notes, défilement) ; ensuite décider d'une **interface de visibilité** des événements (champ `active` existant, rien à coder côté données) et d'appliquer l'exclusion par polarity **aux tags visibles seulement**.
- **Lire les mesures GoatCounter** `Daily-event-1` (MPE), `-2` (Malade), `-3` (Jour OK) et `Daily-note` : événement ÷ `DailyUser-TOTAL`, sur ≥ 4 semaines (une semaine seule est trop bruitée). Vérifier le comptage de 2 hits identiques (total des hits, pas les visiteurs uniques).
- Tap sur les pastilles/note de Résultats → ouvrir l'overlay au bon jour (calculer le rang depuis aujourd'hui) ; reporter `renderResults()` tant que l'overlay est ouvert.
- Jours sans période mais avec event/note : invisibles dans Résultats (option A) — à reconsidérer si besoin.
- **Note de période** (`note` sur `state.history[]`) : traiter d'abord les 4 points qui la perdraient (`closePeriod`, `applySteamroller`, `saveManualEdit`, `mergeAdjacentPeriods`), puis seulement l'UI. Besoin non confirmé (priorité basse).
- Extension à d'autres tags (`numeric`…) ; suggestion « héritage de la veille » (visuelle uniquement, jamais écrite) ; modes `scale` / `choice` sur besoin confirmé ; glisser-coche horizontal (V2 du tableau) ; indicateur « jour non rempli » sur le bouton 📝 (pas de clignotement) ; renommage éventuel du mode `presence` (aucune urgence).
- Gagner de la largeur si besoin : libellé « Aujourd'hui » (0,74 rem ≈ 6 px), colonnes de tag 44 px (≈ 6 px).
- Textes EN/NL du tag `day_ok` et des info-bulles à relire.
- Journal d'événements avec temporalité (début/fin d'état, ex. une MPE du 23 au 26 mars) : voir « Long terme ».

## Rappel de sauvegarde (0.9.31-beta.2 à beta.5, à confirmer par l'usage)

Voir `docs/sauvegarde-export-import.md`.
- **À tester sur appareil** (Android Chrome, puis Windows ; iOS ponctuel) : la liste du § 4 de la note, dont le partage **en `.json.txt`** (vrai tap : feuille de partage, annulation, échec avec message, réimport du fichier) et la garde « interface occupée ». iOS : partage non testé (ne bloque pas la release).
- **Texte du message de mise à jour de la release** : mentionner le rappel (activé par défaut, il apparaîtra chez les utilisateurs qui n'ont jamais exporté).
- **Modal unifié** (chemin a) : **fait en beta.5** pour l'Historique (bouton « Sauvegarder » → modal). Les messages urgents gardent l'export direct « Exporter » (décision du 2026-12-20, `docs/sauvegarde-export-import.md` § E).
- **Passe lisibilité des boutons (à part, à faire)** : texte blanc sur vert (2,9:1) et sur orange (2,3:1) insuffisant ; idée : texte sombre. Bleu plein : 4,2:1 (limite). Valeur du teal sombre gardée en mémoire (`hsl(174,60%,33%)`, § E.3).
- **Sauvegarde automatique** : piste étudiée, **non retenue pour l'instant** (note § D) ; mesurer l'usage (`export-json`, `share-json`) avant de rouvrir.
- À observer : l'objet du message de partage (vide sous Outlook Windows), délai d'envoi de K-9.
- Idées en réserve : ne pas afficher si l'écran a été touché pendant les 5 s ; déclencheur à l'ouverture de l'Historique ; cadence plus espacée après plusieurs refus.

## Installation PWA et navigateurs intégrés (terminé, à confirmer par l'usage)

Voir `docs/installation.md`, § 12.
- Confirmer sur appareils réels : cadence par jour civil (tiers C/D) sur plusieurs jours, `intent://` depuis Facebook sur Android, détection depuis un autre réseau social, affichage EN/NL, Splash 3 après installation par le menu du navigateur.
- Idée : paramètres UTM sur les liens postés sur Facebook, pour mesurer l'impact indépendamment du navigateur.

## Stockage & performance

Voir `docs/optimisation-stockage-performance.md`.
- Surveiller les mesures GoatCounter `DailyUser-LS-above-*MB` avant de trancher entre les options A/B/C/D/E. (Les `Daily-event-*` / `Daily-note` ajoutent jusqu'à 7 hits par ping ; limite GoatCounter de 4 hits/s, file à 400 ms.)
- Passer les 6 écritures directes de `pacingSettings` à `safeSave()` (voir note). Instrumenter `renderWeeklyCharts()` (seule fonction de rendu non fenêtrée) et refaire un test arrière-plan → retour avec la page Résultats affichée, pour localiser le ralentissement perçu au réveil.
- Optimisation générale : quelle partie de l'app demande le plus de calcul / mémoire / batterie ?
- Chantier IndexedDB unique et dédié (plus tard, selon mesures) ; `id` / `updatedAt` / tombstones seulement à ce moment-là.
- Résolution des bugs éventuels.

## Architecture du code et dépôt

- **Extractions possibles, uniquement quand on travaille dessus** (état actuel : `index.html` ≈ 5 070 lignes, script inline ≈ 4 400) :
  - ~~`js/alerts.js`~~ **fait en 0.9.30-beta.3** : `js/alerts.js` (commun), `js/alerts-local.js` (mode local), `js/alerts-server.js` (mode serveur). Les écouteurs du DOM (7b : boutons de test) et l'écouteur `visibilitychange` (qui gère aussi le changement de jour) restent dans `index.html`, qui appelle `catchUpAlertsOnVisible()`.
  - `js/messages.js` (8c mises à jour + 8d messages JSON, ≈ 700 lignes) — préalable : ranger le code d'alertes mélangé dans la zone « 8d » et l'enregistrement du SW exécuté au chargement ;
  - `js/history.js` (15, 16, 21, 21b, 21c, ≈ 900 lignes) — préalable : déplacer dans la section 4 les `if (typeof settings.xxx === 'undefined')` exécutés au chargement.
  - Le cœur (constantes, migration, état, moteur des périodes, `updateUI`, init, swipe) reste dans `index.html`.
- Script `check.js` (Node) ou GitHub Action exécutée à chaque push sur `dev` : syntaxe, doublons de noms globaux, cohérence `<script src>` / `ASSETS_TO_CACHE`, fichiers existants. *À proposer et valider avant de coder.*
- `version.js` partagé via `importScripts` dans `sw.js` pour synchroniser `APP_VERSION` / `CACHE_NAME`. *Optionnel.*
- Mettre à jour `docs/ARCHITECTURE.md` au fil de l'eau (le texte « Logique générale » mentionne des sections qui ont bougé).
- `README.md` ne contient que le titre : décider s'il faut une courte présentation publique (le dépôt est public). Sans urgence.
- Prochaine ancienne version à la racine (`index_v0.928-b54.html`, gardée visible volontairement) : la ranger dans `archive/` quand une version plus récente la remplace.
- Nettoyer le projet Claude : retirer `index(71).html`, `sw(11).js`, `manifest(1).json`, `messages(1).json`, les anciennes synthèses (remplacées par `docs/`) ; retirer aussi `Handoff stratégie d'installation`, `Résumé des changements appliqués suite au Handoff` et `PWA ouverte depuis Facebook` (fusionnées dans `docs/installation.md`) ainsi que `Optimisation CPU, mémoire, batterie` (fusionnée dans `docs/optimisation-stockage-performance.md`).

## Long terme (prospectif, non confirmé)

- Journal d'événements (MPE / crash) avec temporalité — à articuler avec les événements journaliers existants plutôt qu'une structure séparée.
- Rapport PDF exportable pour partage médical (voir « Export rapport PDF » en moyen terme).
- Statistiques avancées (heure du premier lever, % temps couché, tendances).
- ~~FCM~~ : remplacé par Web Push (VAPID) via Cloudflare Workers, voir « Alertes de périodes » et `docs/alertes-serveur.md`.
- Synchronisation de stockage externe (Google Drive / File System Access API) ; synchro multi-appareils (voir `docs/optimisation-stockage-performance.md`, § 5).
- Rapport d'erreur : `_logBuffer[]` existe déjà ; ajouter `window.onerror` + point d'envoi (attention aux données personnelles).
- Dons ? 50 % pour des associations ? Implications fiscales ?
- Mode d'emploi (le moins possible).

## Ergonomie / look

- **Aide contextuelle** (**prochaine release, passe 3**). **Décidé le 2026-12-16 : deux textes distincts.** (1) L'info (i) de la page Mesure affiche un **texte d'aide consultable à volonté** (démarrage rapide, fonctionnalités incontournables par onglet, éventuellement le rappel « couvrir les 24 h »), stocké dans `js/translations.js` (disponible hors ligne ; il suit les versions de l'app). (2) `welcome-v2` est **réduit** aux conditions d'utilisation, au résumé de confidentialité et à l'acceptation, montré une fois. À faire : cadrer l'emplacement et la forme du (i) (peu envahissant, fatigue cognitive), rédiger les textes FR/EN/NL, réécrire `welcome-v2` (voir `docs/messages-json.md` § 5).
- **Écrasement de périodes à la création / modification manuelle** (**prochaine release, passe 4**) : mieux mettre en évidence lorsqu'un grand nombre de périodes sera écrasé (durée totale de la nouvelle période dans le modal ou le confirm, jours de la semaine dans le modal, sigle ⚠️ au-delà de 3 ou 4 périodes écrasées, etc.).
- Couleurs des boutons export / import / ajout (thème ; éviter la couleur des types de périodes) ; couleurs des boutons d'import dans les modals.
- Icône de l'app.
- Empêcher la rotation automatique (`display: standalone` : actif aussi dans un onglet ?).
- Résultats : symbole somme + couleurs des types ; symbole somme rond bleu et vert ; turquoise pour le nombre.
- Unification simple des polices (titres, autres éléments).
- Secondes en gris plus foncé dans Historique.
- Widget (raccourcis chrono) ?
- Mettre à jour la couleur `--beige-light: #e0c896` si besoin (valeur de départ, jamais affinée).

## Fait récemment (mémoire courte)

0.9.31-beta.5 (2026-12-20) : **palette des boutons de l'interface** (mauve = Sauvegarder / Exporter, violet = Partager, variables `--btn-save` / `--btn-share` séparées des couleurs de type ; règle dans `docs/sauvegarde-export-import.md` § E) ; bouton **« Sauvegarder »** de l'Historique (ouvre le modal ; « Sauvegarder maintenant » des Réglages supprimé), « Importer » sans extension et de même largeur, modal avec Exporter avant Partager et textes d'aide plus lisibles, « Mettre à jour » en bleu plein, corps du message de partage avec le contenu du fichier.

0.9.31-beta.4 (2026-12-19) : **modal de sauvegarde refondu** (titre « Sauvegarder vos données », aperçu du contenu réutilisant `summarizeImportData()`, boutons empilés Partager puis Exporter avec une ligne chacun, « Me rappeler demain »), bouton **« Sauvegarder maintenant »** dans les Réglages (mode manuel du modal, sans marquer le jour), « 1 jour » au singulier, **objet et corps du message de partage** préremplis. Note : sauvegarde automatique étudiée et non retenue (§ D de `docs/sauvegarde-export-import.md`).

0.9.31-beta.3 (2026-12-18) : **partage du JSON corrigé** (Chrome refuse `application/json` en Web Share, `canShare()` ne le voit pas : le fichier est maintenant partagé en `text/plain`, `….json.txt` ; plus de repli silencieux, message dans le modal ; événement `share-json-failed`), interrupteur du rappel à pastille (classe `.switch`), bouton « Exporter (.json) » orange, ligne de réglage raccourcie, note renommée `docs/sauvegarde-export-import.md` (A. export, B. rappel, C. import).

0.9.31-beta.2 (2026-12-17) : **rappel de sauvegarde** (Réglages : « Me rappeler de sauvegarder après X jours » + ON/OFF ; modal avec Exporter et Partager, au plus une fois par jour, au démarrage et au retour au premier plan, jamais par-dessus une autre fenêtre) et **partage du fichier JSON** par la feuille de partage du système ; deux événements GoatCounter (`export-json`, `share-json`). Détails, pièges et tests : `docs/sauvegarde-export-import.md`.

0.9.31-beta.1 (2026-12-16) : nettoyages cosmétiques sans effet visible. Log `[Messages] Modal affiché` : la mention « — BLOQUANT » n'apparaît que si le message est bloquant ; clé `dailyEventsDateHeader` supprimée (FR/EN/NL) ; ancien `addAll` commenté de `sw.js` supprimé ; deux commentaires de `js/install.js` corrigés (en-tête de la section 1d, bloc « Splash 2 » replacé). Le commentaire CSS du `z-index` et le commentaire de fin d'`index.html` étaient déjà justes ; aucun défaut d'indentation trouvé dans `sw.js`.

Beta.24 à 28 (2026-12) : pastilles d'événements de l'Historique toujours visibles (indépendantes de la légende, remontées de 3 px) ; Évolution : palier et mode Y conservés après rechargement, date de fin suivant le dernier jour ; **contrôle automatique de mise à jour** au retour au premier plan (lot 1 du chantier démarrage, `docs/demarrage.md` § 8.1) ; refonte des alertes de périodes (plusieurs types par alerte, rattrapage regroupé, cadre « Mode des alertes ») ; cadre légal. Release publiée (beta.28) : anciens points « Publier » et « Landing page » clos.

Beta.20 à 23 (2026-12) : **conditions d'utilisation, politique de confidentialité et `LICENSE` révisé** : `legal.txt` (FR/EN/NL), overlay `#legal-overlay`, deux liens à la fin de « À propos », `welcome-v2` préparé (inactif), README ; détails dans `docs/legal.md`.

Beta.32 à 37 (2026-10) : **import JSON refondu** en deux écrans (« forces en présence » puis vérification), règles simples pour *Remplacer* (l'app devient le fichier) et *Fusionner* (le fichier gagne sur les désaccords ; polarité opposée gérée ; types et profil de l'app jamais modifiés ; tableau de correspondance des types partagé avec le CSV ; périodes futures ignorées), avertissements chiffrés, bouton d'export de secours dans le modal. 70 scénarios joués au harnais. Détails : `docs/notes-events.md` § 4.2 et `docs/tests-import-export.md`.

Beta.29 à 31 (2026-10) : console allégée (plus de log « Profil envoyé », log de veille seulement pour tirage 0) ; séparateur de jours de Résultats plus visible, note retirée de Résultats, pastilles du graphe journalier alignées ; beta.30 : `messages.json?t=` + trace de diagnostic `messagesFetchDiag` ; beta.31 : règle des 7 jours pour les `update` non bloquants (« Plus tard » n'était plus définitif), événement GoatCounter `DailyUser-custom-{N}-types`, note `docs/messages-json.md`.

Rangement du dépôt (2026-10-05) : anciennes versions dans `archive/`, sources d'icônes dans `icons/`, documentation dans `docs/` (`ARCHITECTURE.md` déplacé de la racine). `icon-192.png` / `icon-512.png` restent à la racine (manifest, sw.js).

Tableau journalier refait (beta.24 à 28, 2026-10) : défilement continu avec fenêtre virtuelle de 60 lignes, cadre fixe sur la ligne du haut, panneau de note qui suit puis se recale, bouton « Ajd ⬆ », pastille de date avec sélecteur, limite de 80 caractères fiable (ordinateur et claviers mobiles) avec compteur ambre, colonne Note élastique, info-bulles sur les en-têtes d'événement, colonne Date à largeur mesurée, descriptions des événements revues. Mesure d'usage GoatCounter (beta.28) : `Daily-event-1/2/3` (veille, tirage 0/1/2) et `Daily-note`.

Refactoring en fichiers : `style.css`, `js/translations.js` (beta.20), `js/install.js` + `js/evolution.js` (beta.21), `js/import-export.js` + `js/daily-data.js` (beta.22), `js/results.js` + `ARCHITECTURE.md` (beta.23) ; `sw.js` : installation tout-ou-rien avec `cache: 'reload'`. Note journalière implémentée (80 caractères), événements MPE / Malade / Jour OK, export/import JSON, pastilles dans Résultats / Historique / graphe journalier.
