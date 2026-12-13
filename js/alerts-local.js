// js/alerts-local.js — Alertes de périodes, mode LOCAL (hors ligne) : minuteries dans la page,
// Wake Lock, pseudo-veille et rattrapage au retour au premier plan.
// Ne fonctionne que si l'app reste ouverte ; le mode serveur (js/alerts-server.js) couvre l'app fermée.
// Selon le mode des alertes (getAlertMode, js/alerts.js) : « local » = tout ce fichier ; « mixed » = idem, mais
// le Wake Lock n'est tenu que tant que le serveur n'a pas confirmé ; « server » = page passive, rien n'est joué ici.
// Partie commune (réglages, interface) : js/alerts.js.
// Script classique : lit settings, state, t()… définis dans index.html, à l'exécution seulement.

// Tolérances de retard (ALERT_LATE_TOLERANCE_MS, ALERT_EARLY_MARGIN_MS) et règle commune d'affichage :
// voir js/alerts-shared-sw.js (partagé avec le service worker).

// Tableau pour stocker les IDs des setTimeout() locaux
let localAlertTimers = [];
let autoReleaseWakeLockTimer = null; // Pour relâcher le Wake Lock

// Annule les minuteries locales (sans toucher au registre « déjà jouée »).
function clearAlertTimers() {
    localAlertTimers.forEach(id => clearTimeout(id));
    localAlertTimers = [];
    clearTimeout(autoReleaseWakeLockTimer); // On annule aussi le relâchement programmé du Wake Lock
}

// Annulation complète : minuteries ET registre « déjà jouée » (plus de période, historique reconstruit…).
function cancelAlerts() {
    clearAlertTimers();
    state.sentAlerts = [];
    mirrorPlayedFilter(() => false); // vide aussi la copie IndexedDB
    saveState();
    refreshAlertPlanStore(null, null); // plan vide : plus de période, plus de vagues
    console.log('[cancelAlerts] 🛑 Toutes les alertes locales annulées.');
}

// RÈGLE UNIQUE d'affichage, appelée par chaque minuterie ET au retour au premier plan : joue toutes
// les vagues dues et pas encore jouées, de toutes les alertes concernées par la période en cours.
// La règle elle-même (alertsSelectDue / alertsBuildCatchup, js/alerts-shared-sw.js) est la même que
// celle du service worker :
// - Alerte dont une seule vague est due, en retard d'au plus ALERT_LATE_TOLERANCE_MS : rappel normal.
// - Autres cas (plusieurs vagues dues, ou retard plus grand) : UN SEUL rattrapage pour toutes les
//   alertes, avec le rang de la dernière vague due de chacune.
// Les vagues sont marquées « jouées » AVANT toute attente d'affichage (le SW peut être lent à répondre) :
// deux appels simultanés (plusieurs minuteries qui se réveillent ensemble, retour visible) ne peuvent donc
// pas jouer deux fois la même vague, ni afficher les vagues dans le désordre. Seule la fusion préalable avec
// le registre d'IndexedDB (mergePlayedFromStore) précède le choix : choix et marquage restent d'un seul tenant.
async function playDueWaves() {
    if (state.activeType === null || state.startTime === null) return;
    await mergePlayedFromStore(); // vagues déjà jouées par le service worker

    // Rien ci-dessous n'attend avant le marquage : choix et marquage forment un bloc synchrone.
    if (state.activeType === null || state.startTime === null) return; // la période a pu s'arrêter pendant l'attente
    const now = Date.now();
    const plan = buildServerPlan(state.activeType, state.startTime);
    const { reminders, catchups } = alertsSelectDue(plan.waves, state.sentAlerts, now);
    if (reminders.length === 0 && catchups.length === 0) return;

    reminders.forEach(w => console.log(`[playDueWaves] ⏱️ ${w.name} : 1 vague due, retard réel ${now - w.fireAt} ms`));
    catchups.forEach(c => console.log(`[playDueWaves] ⏱️ ${c.name} : ${c.waves.length} vague(s) due(s), retard réel de la dernière ${now - c.waves[c.waves.length - 1].fireAt} ms`));

    // Marquage immédiat (synchrone), avant le premier await
    const marked = [];
    reminders.forEach(w => marked.push(markWavePlayed(w.alertId, w.runStart, w.index, 'timer')));
    catchups.forEach(c => c.waves.forEach(w => marked.push(markWavePlayed(w.alertId, w.runStart, w.index, 'catchup'))));
    saveState();
    mirrorPlayedAdd(marked);

    try {
        const registration = await navigator.serviceWorker.ready;
        const worker = navigator.serviceWorker.controller || registration.active; // l'instance aux commandes
        if (!worker) throw new Error('aucun SW actif');

        if (catchups.length > 0) {
            const { title, body } = alertsBuildCatchup(catchups, plan.texts, now);
            worker.postMessage({ type: 'DISPLAY_NOW', title, body, tag: 'pacing-catchup' });
            console.log(`[playDueWaves] 🔔 Rattrapage : ${catchups.length} alerte(s)`);
        }
        for (const w of reminders) {
            worker.postMessage({ type: 'DISPLAY_NOW', title: w.title, body: w.body, tag: w.tag });
            console.log(`[playDueWaves] 🔔 Message envoyé au SW actif : ${w.tag}`);
        }
    } catch (e) {
        console.error('[playDueWaves] ❌ Notification impossible, vagues remises en attente :', e);
        unmarkWavePlayed(marked);
        saveState();
    }
}

// Construit et programme les setTimeout en local, pour TOUTES les alertes actives qui
// concernent le type en cours (ensembles de types, éventuellement chevauchants).
// Source de vérité unique pour le Wake Lock : c'est la seule fonction qui sait
// réellement s'il reste des vagues futures à attendre, donc c'est elle qui décide en
// dernier ressort de tenir ou relâcher l'écran (voir la fin de la fonction). Les appelants
// n'ont plus besoin d'appeler requestWakeLock() eux-mêmes après scheduleAlerts().
// Ne vide pas le registre « déjà jouée » : elle ne retire que les entrées des séquences
// terminées. Les vagues déjà passées depuis moins de ALERT_LATE_TOLERANCE_MS sont affichées
// tout de suite (playDueWaves) ; les plus anciennes sont laissées au rattrapage du retour au premier plan.
async function scheduleAlerts(typeId, startTime) {
    clearAlertTimers(); // anciens chronomètres, avant d'en créer de nouveaux
    refreshAlertPlanStore(typeId, startTime); // plan stocké pour le service worker (voir alerts.js)
    const mode = getAlertMode();
    if (mode === 'server') { releaseWakeLock(); return; } // c'est le serveur qui réveille l'appareil : ni minuterie ni écran retenu
    if (!('serviceWorker' in navigator)) { releaseWakeLock(); return; }
    if (Notification.permission !== 'granted') { releaseWakeLock(); return; }

    const runs = getAlertRuns(typeId, startTime);
    if (pruneSentAlerts(runs)) saveState();
    if (runs.length === 0) { releaseWakeLock(); return; }

    const now = Date.now();
    let programmedCount = 0;
    let maxDelayMs = 0; // Va mémoriser le moment de la toute dernière alerte

    for (const run of runs) {
        for (const wave of run.plan) {
            if (isWavePlayed(run.config.id, run.runStart, wave.index)) continue;
            const delay = wave.fireAt - now;
            if (delay < -ALERT_LATE_TOLERANCE_MS) {
                console.log(`[scheduleAlerts] ⏳ Vague ${wave.index + 1} ignorée (trop ancienne : rattrapage)`);
                continue;
            }
            const fireDelay = Math.max(delay, 0);
            if (fireDelay > maxDelayMs) maxDelayMs = fireDelay; // délai le plus lointain
            localAlertTimers.push(setTimeout(playDueWaves, fireDelay));
            programmedCount++;
            console.log(`[scheduleAlerts] ⏱️ ${getAlertName(run.config)} vague ${wave.index + 1} programmée dans ${Math.round(fireDelay / 60000)} min`);
        }
    }

    console.log(`[scheduleAlerts] ${programmedCount} vague(s) programmée(s) pour ${runs.length} alerte(s)`);

    // Mode mixte : une fois les horaires confirmés par le serveur, l'écran n'a plus besoin d'être retenu
    // (pushSyncStatus, js/alerts-server.js, rappelle scheduleAlerts quand cet état change).
    const keepAwake = maxDelayMs > 0 && (mode === 'local' || pushSyncStatus !== 'ok');
    console.log(`[scheduleAlerts] Wake Lock : ${keepAwake ? 'tenu' : 'relâché'} (mode ${mode}, statut serveur ${pushSyncStatus}, ${programmedCount} vague(s) future(s), dernière dans ${Math.round(maxDelayMs / 1000)} s)`);
    if (keepAwake) {
        // Il reste au moins une vague future à attendre — l'écran doit rester allumé.
        requestWakeLock();
        // Relâchement automatique du Wake Lock après la dernière alerte
        console.log(`[WakeLock] Relâchement automatique prévu dans ${Math.round((maxDelayMs + 60000) / 1000)} s`);
        autoReleaseWakeLockTimer = setTimeout(() => {
            console.log("[WakeLock] Dernière alerte terminée, relâchement automatique pour économiser la batterie.");
            releaseWakeLock(); // Cette fonction s'occupe aussi d'éteindre la pseudo-veille
        }, maxDelayMs + 60000); // Se déclenche 60 secondes après la toute dernière notification
    } else {
        // Aucune vague future (toutes déjà passées, ex. rattrapage qui vide tout d'un coup)
        // ou serveur à jour (mode mixte) — plus rien à attendre ici, l'écran n'a plus besoin d'être retenu.
        releaseWakeLock();
    }
}

// ============================================================
// GESTION WAKE LOCK & PSEUDO-VEILLE (après INACTIVITY_DELAY)
// ============================================================

let wakeLock = null;
let wakeLockGen = 0;        // augmentée à chaque libération : une demande en cours qui aboutit ensuite est périmée
let wakeLockPending = null; // demande en cours (une seule à la fois)
let inactivityTimer = null;
const INACTIVITY_DELAY = 20000; // 20000 = 20 secondes

// 1. Fonction pour demander le Wake Lock
// La demande au navigateur est asynchrone : pendant l'attente, wakeLock vaut encore null. Sans précaution, deux demandes
// rapprochées obtenaient deux verrous (le second écrasait la référence du premier, qui restait tenu sans que personne
// puisse le libérer), et une libération pendant l'attente était sans effet (le verrou arrivait ensuite sur un type sans
// alerte). D'où : une seule demande à la fois, et une génération qui périme toute demande antérieure à une libération.
async function requestWakeLock() {
    // CORRECTION : On cherche correctement dans settings.alerts
    const hasActiveAlarms = settings.alerts.some(a => a.enabled && a.typeIds.includes(state.activeType));

    if (!hasActiveAlarms) {
        console.log("[WakeLock] Aucune alarme active, Wake Lock inutile.");
        releaseWakeLock(); // On relâche au cas où une alarme vient d'être désactivée en cours de route
        return;
    }

    // Anti-doublon : un verrou est déjà actif, pas besoin d'en redemander un second —
    // scheduleAlerts() appelle requestWakeLock() à chaque reprogrammation.
    if (wakeLock !== null) return;
    if (!('wakeLock' in navigator)) return;

    // Une demande est déjà en cours : on attend son issue, puis on réévalue (elle peut avoir été périmée par une libération),
    // sauf si une libération a eu lieu depuis cet appel (le verrou n'est alors plus voulu).
    if (wakeLockPending) {
        const wanted = wakeLockGen;
        await wakeLockPending;
        if (wanted === wakeLockGen) await requestWakeLock();
        return;
    }

    const gen = wakeLockGen;
    wakeLockPending = (async () => {
        try {
            const lock = await navigator.wakeLock.request('screen');
            if (gen !== wakeLockGen) { // libération demandée pendant l'attente : ce verrou n'est plus voulu
                lock.release().catch(() => {});
                console.log("[WakeLock] Demande périmée, verrou relâché aussitôt.");
                return;
            }
            wakeLock = lock;
            console.log("[WakeLock] Activé : l'écran restera allumé.");

            // Si le système coupe le Wake Lock (batterie faible, etc.)
            lock.addEventListener('release', () => {
                console.log("[WakeLock] Relâché par le système.");
                if (wakeLock === lock) { // un verrou plus récent ne doit pas être effacé par l'ancien
                    wakeLock = null; // Sans ça, un retour de veille pouvait réacquérir un verrou fantôme sur l'ancien type actif
                    stopInactivityDetection();
                }
            });

            // Une fois le Wake Lock acquis, on lance la surveillance de l'inactivité
            startInactivityDetection();
        } catch (err) {
            console.error(`[WakeLock] Erreur : ${err.name}, ${err.message}`);
        } finally {
            wakeLockPending = null;
        }
    })();
    await wakeLockPending;
}

// 2. Fonction pour relâcher le Wake Lock
// Immédiat : la référence est effacée tout de suite (une demande faite juste après n'est pas ignorée) et la génération
// périme toute demande encore en attente.
function releaseWakeLock() {
    wakeLockGen++;
    const lock = wakeLock;
    wakeLock = null;
    if (lock) {
        lock.release()
            .then(() => console.log("[WakeLock] Désactivé manuellement."))
            .catch(() => {}); // déjà relâché par le système
    }
    stopInactivityDetection();
}

// 3. Gestion de l'inactivité (Pseudo-Veille)
function resetInactivityTimer() {
    clearTimeout(inactivityTimer);
    const sleepOverlay = document.getElementById('sleep-overlay');

    // On n'active l'overlay que si on a un Wake Lock actif
    if (wakeLock && sleepOverlay && sleepOverlay.classList.contains('hidden')) {
        inactivityTimer = setTimeout(() => {
            sleepOverlay.classList.remove('hidden');
            console.log("[Veille] Pseudo-veille activée.");
        }, INACTIVITY_DELAY);
    }
}

// Activités qui repoussent la pseudo-veille. 'input' et 'keydown' couvrent la saisie au clavier virtuel (keypress n'y est
// pas fiable) ; la phase de capture laisse passer le défilement des zones internes (scroll ne remonte pas jusqu'au document).
const INACTIVITY_ACTIVITIES = ['mousedown', 'mousemove', 'keydown', 'input', 'touchstart', 'scroll'];

function startInactivityDetection() {
    INACTIVITY_ACTIVITIES.forEach(type => document.addEventListener(type, resetInactivityTimer, { passive: true, capture: true }));
    resetInactivityTimer();
}

function stopInactivityDetection() {
    clearTimeout(inactivityTimer);
    INACTIVITY_ACTIVITIES.forEach(type => document.removeEventListener(type, resetInactivityTimer, { capture: true }));
    // On cache la veille si elle était affichée
    document.getElementById('sleep-overlay').classList.add('hidden');
}

// Rattrapage des alertes en retard + reprogrammation des futures, au retour au premier plan.
// Appelée par l'écouteur visibilitychange d'index.html (qui gère aussi le changement de jour).
// Le rattrapage lui-même est playDueWaves() (règle unique, voir plus haut) ; ici on la lance puis
// on reprogramme les vagues futures. Les vagues couvertes sont marquées « jouées », pour qu'un autre
// canal (serveur) ne les rejoue pas.
// Ferme une notification « PacingCount » d'attente restée affichée (Android : voir showNothingDue dans sw.js).
async function closeIdleNotifications() {
    try {
        const registration = await navigator.serviceWorker.ready;
        (await registration.getNotifications({ tag: 'pacing-idle' })).forEach(n => n.close());
    } catch (e) { /* sans importance : nettoyage de secours */ }
}

async function catchUpAlertsOnVisible() {
    closeIdleNotifications();
    syncServerPlan(); // horaires du serveur remis à jour au retour (sans effet en mode hors ligne)
    renderAlertModeUI(); // autorisation de notifications relue (retirée ou accordée dans les réglages du système)

    // Pas de réacquisition du Wake Lock ici, volontairement : se fier à l'état de la
    // variable wakeLock à ce stade était fragile (un vrai relâchement système, normal
    // après extinction d'écran, pouvait laisser un état ambigu selon le moment exact).
    // scheduleAlerts() (étape finale) est la seule source de vérité : elle sait
    // réellement s'il reste des vagues futures et décide alors de tenir ou relâcher.

    // Pas de période active → rien à faire, si ce n'est s'assurer que le Wake Lock
    // n'est pas resté tenu par erreur (ex. après suppression de la période en cours).
    if (state.activeType === null || state.startTime === null) {
        releaseWakeLock();
        return;
    }

    // Mode serveur : la page ne joue rien, le serveur s'en charge (voir alerts-server.js)
    if (getAlertMode() === 'server') {
        releaseWakeLock();
        return;
    }

    await playDueWaves();

    // Reprogrammer les vagues futures (le registre « déjà jouée » est conservé)
    scheduleAlerts(state.activeType, state.startTime);

    console.log(`[visibilitychange] ✅ Alertes futures reprogrammées`);
    console.log(`[visibilitychange] ⏱️ Fin séquence retour visible`);
}
