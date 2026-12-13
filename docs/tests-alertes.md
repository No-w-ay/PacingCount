# Plan de test — alertes de périodes

Deux parties : **A** (≈ 5 min, console, sur PC ou téléphone) pour voir tous les textes des modes ; **B** (4 parcours Android, regroupés) pour le comportement réel. Les contrôles Node/Chromium ne remplacent pas ces tests sur appareil.

Pour les parcours B : une alerte courte suffit (seuil et intervalle à partir de **1 min**, p. ex. 1 min, intervalle 1 min, 3 rappels), sur une **combinaison de 3 types** (nom long). Le mode se règle dans Réglages → Alertes.

## A. Voir chaque texte des modes (console)

Ouvrir Réglages, ouvrir la console, coller **une fois** l'assistant ci-dessous. Il simule l'état du navigateur (iOS, permission, push, statut serveur) **sans rien enregistrer** et affiche le texte du mode choisi dans la console ; la zone « Mode des alertes » se met aussi à jour à l'écran. `simReset()` recharge la page : tout redevient réel (le faire en fin de test).

```js
window.simAlert = (o = {}) => {
  const d = Object.assign({ mode: 'mixed', ios: false, inst: true, notif: true, perm: 'granted', push: true, st: 'ok' }, o);
  window._simSaved = window._simSaved || { mode: settings.alertMode, N: window.Notification };
  settings.alertMode = d.mode;
  isIOSDevice = () => d.ios;
  isPWAInstalled = () => d.inst;
  pushIsSupported = () => d.push;
  pushSyncStatus = d.st;
  if (d.notif) {
    window.Notification = window._simSaved.N;
    Object.defineProperty(Notification, 'permission', { get: () => d.perm, configurable: true });
  } else delete window.Notification;
  renderAlertModeUI();
  const b = document.getElementById('alert-mode-opt-' + d.mode);
  console.log(b.innerText.replace(/\n+/g, '\n'));
};
window.simReset = () => location.reload();
```

Puis une commande par cas (la ligne dit ce qu'on doit voir en bas du cadre). Valeurs par défaut de l'assistant : mode `mixed`, iOS non, installée, Notification présente, permission `granted`, push supporté, statut `ok`.

```js
// ----- Mode Hors ligne -----
simAlert({ mode: 'local', ios: true, inst: false })        // iOS : installer l'app (Partager → Sur l'écran d'accueil)
simAlert({ mode: 'local', ios: true, notif: false })       // iOS 16.4+ nécessaire
simAlert({ mode: 'local', notif: false })                  // notifications non disponibles sur ce navigateur
simAlert({ mode: 'local', perm: 'default' })               // autorisation à accorder + bouton « Autoriser »
simAlert({ mode: 'local', perm: 'denied' })                // à réactiver dans les paramètres de l'appareil
simAlert({ mode: 'local' })                                // ✔ Fonctionnel

// ----- Mode Serveur autorisé (recommandé) -----
// (le mode « Réveil serveur pur » est masqué depuis la beta.28 : visible seulement en mode développeur)
simAlert({ ios: true, inst: false })                       // iOS : installer l'app
simAlert({ ios: true, notif: false })                      // iOS 16.4+ nécessaire
simAlert({ notif: false })                                 // notifications non disponibles
simAlert({ perm: 'default' })                              // autorisation à accorder + bouton « Autoriser »
simAlert({ perm: 'denied' })                               // à réactiver dans les paramètres de l'appareil
simAlert({ push: false })                                  // ✔ notifications + ✖ pas de réveil serveur + repli premier plan
simAlert({ st: 'ok' })                                     // ✔ Fonctionnel
simAlert({ st: 'pending' })                                // ✔ notifications + ? serveur non joignable, reprise automatique + repli
simAlert({ st: 'unavailable' })                            // ✔ notifications + ✖ liaison serveur impossible + repli
simAlert({ st: 'unknown' })                                // ✔ notifications + « Vérification du serveur en cours… »
```

À contrôler à chaque cas : la description et la **condition** (« …doit rester au premier plan »), les icônes (✔ vert, ✖ rouge, ? rouge) et le bouton « Autoriser » quand prévu. Refaire le tour (ou au moins 3 cas : `local` ok, `mixed` ok, `mixed` pending) après avoir changé la langue (FR, EN, NL) ; relancer alors `renderAlertModeUI()` ou la dernière commande. En NL/EN : pas d'espace avant « : ». Dans le modal de création d'alerte : titres suivis de « : » (FR avec espace insécable).

## B. Parcours sur Android (4 parcours, ≈ 15–20 min chacun, en parallèle de la vie normale)

| # | Parcours | Étapes | Attendu |
|---|---|---|---|
| 1 | **Hors ligne + alerte créée en cours de période** | Mode Hors ligne. Démarrer une période sans alerte, attendre ~2 min, **puis** créer l'alerte (seuil 1 min, intervalle 1 min, 3 rappels). Ne plus toucher l'app. | L'écran s'assombrit après quelques instants. Les vagues déjà passées sont ignorées (pas de rattrapage énorme à la création) ; les rappels suivants sonnent à l'heure avec **titre court** « Rappel 2/3 » et **corps « 2 min : nom de la combinaison »** (sur plusieurs lignes si long). |
| 2 | **Mixte, app fermée + push sans rien d'échu (show-then-close)** | Mode Mixte, statut ✔. Démarrer la période, **fermer l'app** : le 1er rappel arrive sans ouvrir l'app. Rouvrir l'app, passer en mode avion, **supprimer l'alerte**, fermer l'app, rétablir le réseau avant l'heure du rappel suivant, attendre. | 1er rappel reçu app fermée. Ensuite le push arrive **sans rien d'échu** : aucune notification ne reste visible, aucun son, pas de notification générique de Chrome. (Un très bref clignotement est possible ; le noter.) |
| 3 | **Mixte, réseau coupé + rattrapage** | Mode Mixte. Mode avion, démarrer la période, app **au premier plan** : le 1er rappel sonne localement (Wake Lock). Puis mettre l'app en arrière-plan (écran éteint) jusqu'après le rappel suivant, rouvrir l'app. | 1er rappel local à l'heure. À la réouverture : **un seul rattrapage**, titre « Rattrapage 3/3 », corps « N min : nom » (plusieurs alertes : titre « Rattrapage (N alertes) », une ligne par alerte). Rétablir le réseau : statut repasse à ✔. |
| 4 | **Permission retirée** | Réglages du système : retirer la permission de notifications de l'app, revenir sur Réglages → Alertes. | Le cadre suit sans recharger (✖ « à réactiver dans les paramètres… »), dans les deux modes. |

Windows Chrome (rapide) : parcours 1 en mode Hors ligne, et parcours 2 en mixte (Chrome **fermé** : pas de notification, elle arrive à la réouverture — comportement connu). iOS : ponctuellement, parcours 2 (show-then-close, le plus strict) après installation sur l'écran d'accueil.

## À noter pendant les parcours (sans test dédié)
- **Tolérance de 60 s** (`ALERT_LATE_TOLERANCE_MS`, `ALERT_EARLY_MARGIN_MS = 1000`) : noter l'écart entre l'heure prévue et la réception de chaque rappel, et tout rattrapage inattendu pour un retard < 60 s. Ajuster seulement si les logs montrent un problème.
- Si le show-then-close échoue : repli = notification très discrète fermée automatiquement après quelques secondes.
- Partager les logs console (`[playDueWaves]`, `[scheduleAlerts]`, `[alertMode]`) en cas d'anomalie.

## Observations de test (2026-12-06, beta.25) et corrections beta.26
- Parcours 1 : alerte 1 min ×3 créée à 2 min 15 → seule la vague 3 sonne (règle `armedAt`, normal). Après un glissement de déverrouillage, la pseudo-veille ne revenait pas (corrigé en beta.26 : minuteur réarmé). Écran resté allumé plus de 10 min : **non expliqué**, non reproduit ; logs ajoutés en beta.26 (`[scheduleAlerts] Wake Lock : …`, `[WakeLock] Relâchement automatique prévu dans N s`). À surveiller aux prochains tests : relever si la ligne « Dernière alerte terminée, relâchement automatique » apparaît.
- Réouverture à froid de l'app (fermée par Android ou par l'utilisateur) : aucun rattrapage n'était joué (seul le retour au premier plan le faisait). Corrigé en beta.26 : rattrapage au démarrage (hors mode serveur pur). **À retester** : parcours 3 en rouvrant l'app après l'heure d'une vague due (réseau coupé ou non) → un rattrapage immédiat.
- Mixte, app fermée, réseau perdu : un push non livré dans les 300 s est perdu (TTL du Worker) ; le rattrapage à la réouverture prend le relais.

## Observations de test (2026-12-08, beta.26) et suite
- Parcours 1 et 3 : OK. Parcours 2 : la notification « PacingCount » du show-then-close est restée une fois affichée (Android) ; défaut mineur gardé en observation (renforcement possible : délai avant fermeture, nettoyage au démarrage).
- Parcours 4 (autorisation retirée dans les réglages Android) : la croix n'apparaît qu'après un clic sur « Test notif immédiate » ou un rechargement ; après réautorisation, rien ne s'affiche tant que l'app n'est pas redémarrée. **Limite acceptée** (voir `docs/alertes-serveur.md` §10–11).
- **À refaire en beta.27, avec les logs de la console** : retirer l'autorisation dans les réglages du téléphone, cliquer sur « Test notif immédiate » → noter les lignes `[Test notif] …` (« showNotification refusée » ou « résolue, notifications visibles : N ») et, après réautorisation sans redémarrage, les mêmes lignes. Même test sur iOS si possible.

## Observations de test (2026-12-13, beta.27) et corrections beta.28
- Titres (« Rappel n/total », « Rattrapage … ») : bons sur Android.
- Parcours 2 : la notification « PacingCount » du show-then-close est **restée affichée** (3e observation, Android). Beta.28 : fermeture après 2 s + nettoyage de secours. **À refaire** : même scénario (supprimer l'alerte hors ligne, laisser le push arriver app fermée) → aucune notification ne doit rester ; noter si un bref éclair est visible.
- Autorisation retirée avec une alerte programmée : la notification suivante n'arrive pas, le log du service worker dit `Affichage REFUSÉ … No notification permission has been granted` et la croix apparaît dans « Mode des alertes » (comportement voulu, limite documentée). Retards réels des minuteries locales : 4 et 13 ms.
- Pseudo-veille pendant la saisie dans le journal (clavier virtuel) : corrigée en beta.28 (`input`, `keydown`, `scroll` en capture). **À refaire** : taper une note de plusieurs lignes avec une alerte en attente (Wake Lock tenu) → l'overlay noir ne doit pas apparaître pendant la saisie ; il revient ~20 s après la dernière activité.

## Test iOS à envoyer à un testeur (≈ 10 min, iPhone sous iOS 16.4 ou plus)
1. Dans Safari, ouvre l'adresse de l'application, touche « Partager », puis « Sur l'écran d'accueil ». Ouvre ensuite l'application **depuis l'icône** (pas depuis Safari).
2. Réglages → « Mode des alertes » : choisis « Réveil serveur autorisé (recommandé) » et touche « Autoriser » quand l'application demande les notifications. Note le texte affiché (il devrait finir par « Fonctionnel »).
3. Réglages → « Alertes de périodes » → « Ajouter une alerte » : seuil 1 min, intervalle 1 min, 3 rappels, un type de période au choix.
4. Onglet « Mesure » : démarre la période correspondante, **ferme complètement l'application** (glisse vers le haut), verrouille l'écran et attends 4 min.
5. Note : les notifications reçues (heure, titre, texte), si elles ont fait du bruit, et si une notification « PacingCount » sans texte est restée affichée.
6. Rouvre l'application et note s'il y a une notification « Rattrapage… ».
7. Envoie la version d'iOS, la version de l'application (Réglages → À propos) et tes notes.
