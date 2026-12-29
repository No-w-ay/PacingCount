# Séquence de démarrage — note de chantier (dégrossissage)

> État : **chantier scindé en deux lots** (voir § 8). **Lot 1 codé en 0.9.30-beta.25** (contrôle automatique de mise à jour au retour au premier plan, § 8.1) ; **lot 2 = analyse préliminaire, rien décidé, rien codé** (§ 3 à 7, § 8.2). Source de vérité : le code (`index.html` section « 23. INITIALISATION AU DÉMARRAGE » et fin du script ; `js/install.js` `checkAndShowInstallSplash()` ; `js/alerts-local.js` ; `sw.js`). Les numéros de ligne changent : se repérer aux noms de fonctions. Chaque constat est marqué **[vérifié]** (lu dans le code), **[partiel]** ou **[à vérifier]**.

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

**C11 — Une app jamais redémarrée ne voit jamais les mises à jour [vérifié dans le code, hypothèse confirmée par l'observation].** `checkMessages()` ne tourne qu'au chargement de la page et sur `updatefound`. Le navigateur ne cherche un nouveau `sw.js` qu'à une **navigation** (ou à un événement push/sync). Une PWA gardée en mémoire des jours ou des semaines, rouverte par simple retour au premier plan, ne fait donc ni l'un ni l'autre : elle ne détecte rien, et les messages de type `update` (dont les rappels) ne peuvent pas lui parvenir. Observé : environ 5 % des utilisateurs restés en 0.9.28-beta.54 malgré deux messages de rappel. Traité par le lot 1 (§ 8.1).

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

- **Vérification périodique par minuteur en arrière-plan** (`setInterval`) : consomme des ressources en continu et ne sert à rien tant que l'app est masquée. On vérifie uniquement au **retour au premier plan** (§ 8.1).
- **Écrire la date du dernier contrôle dans le stockage** : inutile pour le lot 1 (état en mémoire, remis à zéro au rechargement, ce qui est voulu : un rechargement fait déjà son contrôle) et évite une écriture de plus.
- **Vérification systématique à chaque retour au premier plan** : alourdit tous les retours pour un bénéfice quotidien. Remplacée par une règle « jour calendaire suivant ET au moins 12 h ».
- **Drapeau « message en attente » dans le lot 1** : repoussé au lot 2 pour rester simple (voir § 8.2).

## 8. Découpage en deux lots

### 8.1 Lot 1 — codé en 0.9.30-beta.25 (très léger, faible risque)

Objectif : sécuriser les mises à jour suivantes en permettant à une app jamais redémarrée de détecter une nouvelle version (C11). Équivalent automatique du bouton « Vérifier mise à jour » des Réglages, sans interface propre.

- **Déclenchement** : au retour au premier plan (`visibilitychange` visible), **seulement si** le jour calendaire a changé depuis le dernier contrôle **et** qu'au moins **12 h** se sont écoulées (donc pas de contrôle à 23 h 50 puis 0 h 10). État **en mémoire**, initialisé au chargement : aucune écriture dans le stockage.
- **Décalage de 5 s** (`setTimeout`), annulé si la page repasse en arrière-plan avant ; non compté dans ce cas, donc réarmé au prochain retour. Les retours au premier plan restent légers (un simple test de dates).
- **Au tir** : page masquée ou hors ligne → rien, rien de compté. Sinon : SW **déjà en attente** → `waitingWorker` renseigné, `_messagesCache` remis à zéro, `checkMessages()` (si l'interface est libre) ; sinon `registration.update()`, qui déclenche `updatefound` → `checkMessages()` existant. Erreurs : silencieuses (log console).
- **Garde « interface occupée » (`isUiBusyForUpdatePrompt()`)** : splash d'installation, pseudo-veille active, ou une des modales/overlays listés (message, mise à jour, édition, alerte, import, export, profil, Évolution, événements journaliers, mentions légales) → pas de message par-dessus. Le contrôle est alors **compté comme fait** : le prochain essai est le **lendemain** (limite assumée du lot 1, c'est le drapeau « en attente » du lot 2 qui l'améliorera). Même garde dans le gestionnaire `updatefound`, qui remet aussi `_messagesCache` à zéro pour lire un `messages.json` frais (cas C2, sur ce seul chemin).
- **Ne touche pas** : la logique de `messages.json` (éligibilité, règle des 7 jours, `seenMessages`, `lastShownUpdate`), `sw.js` (hors `CACHE_NAME`), le splash d'installation, les alertes.
- **Tests** : harnais Node sur le vrai bloc de code (35 vérifications : jours, écart 12 h, minuteur unique, annulation, page masquée, hors ligne, SW en attente, modale ouverte, erreurs, liste des gardes). **Testé sur appareil** : retour visible + changement de jour OK (beta.26) ; garde modale OK avec `alertModal` ouvert, le SW s'installe sans message par-dessus (beta.27) ; `update` affiché sans rechargement. Seul le chemin « SW déjà en attente » n'est vérifié qu'au harnais. Observation sans suite : le log `bloquant:` est vide quand le message n'a pas de `blockAfter` (cosmétique, voir `docs/TODO.md`). Astuce console pour forcer un contrôle : `_autoUpdateLastDay = ''; _autoUpdateLastTime = 0; scheduleAutoUpdateCheck();` puis laisser 5 s.
- **Inconnues** : durée réelle de `registration.update()` sur appareil ; une app tuée par l'OS puis rouverte repasse par un chargement complet (hors sujet du lot 1).

### 8.2 Lot 2 — révision plus profonde (plus tard, selon évaluation)

À décider et à coder par petites passes, après les tests du lot 1 :

1. **Drapeau « message en attente »** : si un message `update` n'a pas pu être montré (interface occupée, SW pas encore prêt), le représenter dès que l'interface est libre, au lieu d'attendre le lendemain (C6).
2. **Règle des 7 jours en jours calendaires** : après « Plus tard », réafficher à partir du 7ᵉ passage à minuit (au moins 7 jours calendaires après l'essai précédent) plutôt que 7 × 24 h (`evaluateMessageEligibility()`, `dismissMessage()`).
3. **Fetch de `messages.json` avec délai maximal** (C1) et **échec non mémorisé définitivement** (C2, au-delà du chemin du lot 1).
4. **« Vu » = montré** (C3) : écrire l'indicateur à l'affichage, avec une clé distincte (ex. `lastAnnouncedVersion`) pour ne pas casser `lastSeenVersion`.
5. **Rattrapage d'alertes au démarrage à froid** (C4) : `playDueWaves()` idempotent avant `scheduleAlerts()`, à placer avant le splash (principe 3).
6. **Option B** : indicateur persistant sur le bouton « Vérifier mise à jour » quand un SW est en attente. **Option C** : rechargement doux après plus de 24 h d'arrière-plan. À évaluer selon les résultats du lot 1.
7. Éventuel garde-fou si `serviceWorker.ready` ne se résout jamais (`getNewVersionFromSW()`).
8. Matrice de scénarios (§ 6, point 2), puis orchestrateur (C7) seulement si les corrections ponctuelles ne suffisent pas.

### 8.3 Ajout hors lots — rappel de sauvegarde (0.9.31-beta.2)
Un modal de rappel de sauvegarde (`docs/sauvegarde-export-import.md`) prend la **dernière place** de la séquence : il est armé à la fin de `showStartupToasts()` (après `checkMessages()`, qu'il attend, erreur comprise) et à chaque retour visible, avec le même décalage de 5 s et la même garde `isUiBusyForUpdatePrompt()` que le contrôle automatique de mise à jour (le nouveau modal y est listé). Empêché, il n'est pas marqué comme montré et revient au prochain retour au premier plan. Ne modifie ni l'ordre des étapes ni `checkMessages()`.
