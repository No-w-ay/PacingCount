# Séquence de démarrage — note de chantier (dégrossissage)

> État : **analyse préliminaire, rien décidé, rien codé.** Source de vérité : le code (`index.html` section « 23. INITIALISATION AU DÉMARRAGE » et fin du script ; `js/install.js` `checkAndShowInstallSplash()` ; `js/alerts-local.js` ; `sw.js`). Les numéros de ligne changent : se repérer aux noms de fonctions. Chaque constat est marqué **[vérifié]** (lu dans le code), **[partiel]** ou **[à vérifier]**.

## 1. Objet

Beaucoup de choses se passent au lancement : migration et lecture du stockage, enregistrement du service worker, détection de mise à jour, mesures GoatCounter, vérification du stockage, splash d'installation, messages JSON, reprogrammation et rattrapage des alertes, changement de jour. Objectif : **vérifier la robustesse de cette séquence et la pertinence de ses priorités**, avant d'ajouter d'autres éléments (ex. `welcome-v2`).

## 2. Séquence actuelle (cartographie)

Scénario : lancement à froid, page chargée. Les étapes 1 à 5 sont synchrones, dans l'ordre du script.

1. **Stockage** : `isFirstEverLaunch` capturé, puis `migrateLocalStorage()`, lecture de `settings`, `state`, `dailyData` ; complétion des champs manquants de `settings` ; resynchronisation des tags builtin.
2. **Service worker** : `register('./sw.js')` ; détection d'un SW en attente (`waitingWorker`) au chargement ou plus tard (`updatefound`).
3. **Version et mesures** : comparaison `lastSeenVersion` / `APP_VERSION` → drapeau `_pendingUpdateInstalledToast` ; `lastSeenVersion` **réécrit aussitôt** ; événements GoatCounter (mise à jour, `NewUser-*`, ping quotidien) mis en file ; `lastDailyPingSent` écrit à la mise en file.
4. **Vérification du stockage** : une fois par jour, taille du localStorage / 5 Mo codés en dur ; si ≥ 90 % → drapeau `_pendingStorageWarningToast` et `lastStorageWarningSent` **écrit aussitôt**.
5. **Rendu initial** : boutons, types, profils, mode dev, `updateUI()`.
6. **Chaîne d'affichage asynchrone** : `checkBlockingUpdate()` (fetch de `messages.json`) → si mise à jour **bloquante** affichée : fin de la chaîne ; sinon, après **2 500 ms** : `checkAndShowInstallSplash()` → si un splash s'affiche, la suite est enchaînée **depuis sa fermeture** (`closeInstallSplash()` → `showStartupToasts()`) ; sinon `showStartupToasts()` directement : toast « mise à jour installée », toast stockage, puis `checkMessages()` (un seul message par lancement).
7. **Alertes** : `syncAlertsWithTypes()`, puis, si une période est active, `scheduleAlerts()` (les vagues déjà passées sont ignorées), puis `syncServerPlan()`. Indépendant de l'étape 6.
8. **Écouteurs permanents** : `visibilitychange` (changement de jour ; `catchUpAlertsOnVisible()` = rattrapage + reprogrammation), `online`/`offline` (alertes serveur), `updatefound` (relance `checkMessages()` si ni splash ni modal ouvert).

Priorité d'affichage actuelle : **mise à jour bloquante > splash d'installation > toasts > message JSON.** Les alertes (étape 7) ne sont dans aucune file : elles s'exécutent en parallèle.

## 3. Principes de priorité proposés (à discuter)

1. **Les données d'abord.** Lecture, migration et intégrité du stockage avant tout affichage ou effet de bord. Une donnée illisible ne doit jamais être écrasée en silence.
2. **Correctif critique > tout** (kill switch) : déjà le cas, sans délai.
3. **Le temps réel utilisateur > la communication.** Une période active, une alerte due, passent avant splash, toasts et messages ; un splash ou un message ne doit jamais retarder ni masquer une alerte due.
4. **Un seul élément bloquant à la fois** (splash, modal, message), dans un ordre explicite ; les toasts ne bloquent pas. Un message par lancement (déjà le cas).
5. **Rien d'essentiel ne dépend du réseau.** Tout appel réseau du démarrage a un délai maximal ; hors ligne ou réseau lent ne retarde pas l'affichage local.
6. **« Vu » = montré, pas détecté.** Un drapeau « déjà fait » s'écrit quand l'élément a été **réellement affiché** (ou fermé), jamais à la détection.
7. **Étapes rejouables.** Chaque étape peut être relancée (retour visible, `updatefound`, `online`) sans doublon ni état incohérent.
8. **Démarrage à froid et retour visible suivent les mêmes règles** (surtout pour le rattrapage des alertes).
9. **La télémétrie ne décide de rien** : jamais devant l'utilisateur, jamais bloquante.

## 4. Constats préliminaires

**C1 — La chaîne d'affichage dépend d'un fetch sans délai maximal [vérifié].** Le `setTimeout(2500)` n'est armé qu'**après** la résolution de `checkBlockingUpdate()`, donc de `fetchMessagesJSON()`, qui n'a ni `AbortController` ni délai. Réseau coupé net : l'échec est rapide. Réseau dégradé (connecté mais qui ne répond pas) : splash d'installation, toasts et messages restent en attente, potentiellement très longtemps. Piste : course avec un délai (quelques secondes), ou découpler le splash du fetch.

**C2 — Résultat du fetch mémorisé, y compris l'échec [vérifié].** `_messagesCache` vaut `null` après un échec et n'est plus jamais relu : si le premier fetch échoue (hors ligne au lancement), aucun message ne s'affiche avant le prochain chargement de page, même si le réseau revient. Les relances par `updatefound` réutilisent aussi un cache potentiellement périmé.

**C3 — « Fait » écrit avant « montré » [vérifié].** `lastSeenVersion` (toast « mise à jour installée ») et `lastStorageWarningSent` (toast stockage) sont écrits à l'étape 3/4 ; les toasts sont affichés bien plus tard. Perte possible : app fermée avant la fin de la chaîne ; splash fermé avec `skipMessages` (installation acceptée) ; mise à jour bloquante (le toast stockage est perdu pour la journée). Principe 6.

**C4 — Pas de rattrapage des alertes au démarrage à froid [partiel].** `docs/ARCHITECTURE.md` le dit explicitement ; `catchUpAlertsOnVisible()` n'est branché que sur `visibilitychange`, qui ne se déclenche pas pour une page qui se charge déjà visible. Au démarrage, `scheduleAlerts()` **ignore** les vagues trop anciennes. Conséquence en mode local : une app tuée par l'OS puis rouverte ne joue pas les alertes dues entre-temps (le mode serveur est couvert par le push). À confirmer dans `js/alerts-local.js` (corps de `catchUpAlertsOnVisible()` et règle d'ancienneté) ; et à décider : rattraper au démarrage, et **à quel rang** face au splash (principe 3).

**C5 — « Vérification du stockage » = seulement la taille du localStorage [vérifié].** Une fois par jour, ratio contre une limite codée en dur (5 Mo, seuil 90 %). Aucun appel à `navigator.storage.persist()` ni `estimate()` ; pas de test d'accessibilité d'IndexedDB (plan d'alertes et état push) ; pas de test d'écriture réelle. Le comportement si `localStorage` est inaccessible (navigation privée, quota, blocage) n'est géré que localement (`try/catch` autour de l'étape 3). Voir aussi `docs/optimisation-stockage-performance.md` et le point TODO sur `STORAGE_WARN_RATIO`.

**C6 — Course service worker / message `update` [vérifié, limite connue].** Un message `update` n'est montré que si un SW est **déjà en attente** à cet instant ; sinon il est sauté sans log. La relance par `updatefound` est bloquée si un splash ou un modal est ouvert, et ne se représente pas seule. Le téléchargement des ressources par le nouveau SW peut dépasser largement les 2,5 s.

**C7 — Splash d'installation et messages enchaînés par rappels [vérifié].** La suite de la chaîne n'existe que dans `closeInstallSplash()` : fragile si un splash est fermé par un autre chemin (ex. `closeInstallSplashConfirmation()`), et difficile à étendre (ajout de `welcome-v2`, d'un rattrapage d'alertes…). Piste : un **orchestrateur de démarrage** à file explicite (priorité, un seul bloquant à la fois, marquage « vu » à l'affichage).

**C8 — Télémétrie en début de séquence [vérifié, secondaire].** Les événements sont mis en file avant le rendu ; `lastDailyPingSent` est écrit à la mise en file, pas à l'envoi : une file abandonnée (bloqueur de pub, hors ligne) fait perdre la journée de mesure. Sans conséquence pour l'utilisateur.

**C9 — Alertes lancées avant la chaîne d'affichage [vérifié].** `scheduleAlerts()` et `syncServerPlan()` ne dépendent ni du fetch ni du splash : bon point (principe 3) à **conserver**.

**C10 — Non lus pour l'instant [à vérifier].** Corps de `migrateLocalStorage()` et comportement si `settings`/`state` sont illisibles ; activation du SW (`clients.claim()`, `skipWaiting()` dans `sw.js`) ; démarrage d'`alerts-server.js` ; interaction avec `welcome-v2` (conditions d'utilisation) et le splash d'installation au tout premier lancement.

## 5. Questions ouvertes

1. Ordre cible : le trio actuel (splash > toasts > message) est-il le bon ? Que faire au **premier lancement**, où splash d'installation et message de bienvenue (`welcome-v2`) se suivraient ?
2. Rattrapage d'alertes au démarrage à froid : oui ou non ? Rang par rapport au splash ?
3. Délai maximal du fetch de `messages.json` (ordre de grandeur : 3 à 5 s) ?
4. Demander `navigator.storage.persist()` ? À quel moment (après un geste, après le splash) ? Vérifier IndexedDB au démarrage ?
5. Marquer « vu » à l'affichage : accepte-t-on qu'un toast puisse se représenter si l'app est fermée avant sa fermeture ?
6. Un orchestrateur de démarrage (file explicite) ou des corrections ponctuelles ?

## 6. Plan de travail proposé

1. **Compléter la cartographie** : lire les points C10 ; tableau « étape → lit/écrit quoi → dépend du réseau ? → bloquant ? ».
2. **Matrice de scénarios** (ce qui s'affiche, dans quel ordre) : premier lancement navigateur / installé ; lancement à froid avec période active et alertes dues ; retour visible ; mise à jour détectée ; mise à jour bloquante ; hors ligne ; réseau dégradé ; stockage ≥ 90 % ; `localStorage` inaccessible ; changement de jour ; `welcome-v2` actif.
3. **Rejouer les scénarios au harnais** (comme pour `docs/tests-alertes.md`) pour confirmer C1 à C4 avant toute correction.
4. **Trancher les questions du §5**, puis corriger par petits patchs (d'abord C1 et C3, les moins risqués), ou concevoir l'orchestrateur (C7) si la décision va dans ce sens.

## 7. Pistes écartées

Aucune pour l'instant.
