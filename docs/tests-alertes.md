# Plan de test — alertes de périodes

Tests sur appareil (Android Chrome en priorité, Windows Chrome, iOS ponctuellement). Les contrôles Node/Chromium ne remplacent pas ces tests.
Pour aller vite : alertes courtes (ex. seuil 5 min, intervalle 5 min, 2–3 rappels) ; le mode se règle dans Réglages → Alertes.

## Scénarios

| # | Scénario | Comment faire | Attendu | Où vérifier |
|---|---|---|---|---|
| 1 | Hors ligne, app au premier plan | Mode Hors ligne, alerte 5 min, période démarrée, ne pas toucher | Assombrissement après quelques instants ; notification à l'heure, **titre court** « 5 min (rappel 1/3) », **corps = nom de la combinaison** (retour à la ligne si long) | Notification, console |
| 2 | Mixte, app fermée, réseau OK | Mode Mixte, période démarrée, fermer l'app | Notification à l'heure sans ouvrir l'app (réveil serveur) | Notification, console au retour |
| 3 | Mixte, réseau coupé au démarrage | Mode avion, démarrer la période, app au premier plan | Wake Lock actif, alerte locale ; au retour du réseau, statut ok | Icône d'état, console |
| 4 | Alerte créée période en cours | Démarrer une période, créer l'alerte avec seuil déjà dépassé | Vagues déjà passées ignorées (`armedAt`), seules les futures sonnent | Résumé, console |
| 5 | Rattrapage | Mixte, app fermée, push retardé ou app rouverte après l'heure | Un seul rattrapage : titre « N min (rappel n/total) », corps « Rattrapage : nom » ; plusieurs alertes : « Rattrapage : N alertes » + une ligne chacune | Notification |
| 6 | Show-then-close (push sans rien d'échu) | Mixte, app fermée : supprimer ou désactiver l'alerte **hors ligne**, laisser le push arriver | Aucune notification visible ni son qui reste ; pas de notification générique Chrome. **Android d'abord, puis iOS** | Barre de notifications, `getNotifications()` |
| 7 | Tolérance 60 s | Relever sur quelques jours le retard des pushs reçus | Pas de rattrapage inattendu pour un retard < 60 s ; noter les cas limites | Logs console (`[playDueWaves]`, SW) |
| 8 | Permission retirée | Retirer la permission dans les réglages système | Icône d'état suit en direct, modes concernés signalés | Réglages de l'app |
| 9 | Changement de langue FR/EN/NL | Changer la langue puis ouvrir le modal d'alerte | Titres intermédiaires suivis de « : » (FR : espace insécable avant) ; textes des modes complets | Modal, Réglages |

## Extraits console

```js
// État de la synchro serveur et mode
settings.alertMode; pushSyncStatus;
// Simuler iOS non installé (alert de création)
isIOSDevice = () => true; isPWAInstalled = () => false;
```

Plan, registre et horaires : lire les stores IndexedDB de l'app (DevTools → Application → IndexedDB).

## À observer sur la durée
- Retards réels des pushs (calibrage de `ALERT_LATE_TOLERANCE_MS = 60000` ; `ALERT_EARLY_MARGIN_MS = 1000`) : ajuster seulement si les logs montrent un problème.
- Repli si le show-then-close échoue : notification très discrète fermée automatiquement après quelques secondes.
