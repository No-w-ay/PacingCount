// js/alerts-server.js — Alertes de périodes, modes SERVEUR et MIXTE : abonnement Web Push et
// synchronisation des horaires d'alerte avec le Worker Cloudflare. Script classique (pas de module).
// Partie commune (choix du mode, interface) : js/alerts.js ; mode local : js/alerts-local.js.
// Serveur : dossier cf-worker/. Le push est envoyé VIDE : à sa réception, sw.js joue les vagues dues d'après
// le plan stocké dans IndexedDB (textes déjà traduits par la page).
// Le serveur ne reçoit que des horaires (ms) et l'adresse d'abonnement push : jamais de noms ni de données de santé.
// L'envoi lui-même (alertsPushSync), l'état de synchronisation (identifiant d'appareil, numéro de séquence,
// adresse d'abonnement, horaires confirmés : clé 'push' d'IndexedDB) et les constantes du serveur sont dans
// js/alerts-shared-sw.js, partagés avec le service worker qui remet le serveur à jour après un push.

// Clé locale séparée : jamais incluse dans l'export des données (l'identifiant sert d'accès côté serveur).
const PUSH_DEVICE_ID_KEY = 'pushDeviceId';
// Nouvel essai automatique tant que la synchronisation est en attente : 2 min ; après des erreurs répondues par le Worker
// lui-même (5xx, 429…), espacement 2 min, 10 min puis 30 min, pour ne pas aggraver une panne. Retour à 2 min dès que
// l'état redevient « ok ». Une panne de réseau côté téléphone ne ralentit rien (aucune requête n'atteint Cloudflare).
const PUSH_RETRY_STEPS_MS = [2 * 60 * 1000, 10 * 60 * 1000, 30 * 60 * 1000];
const PUSH_HEALTH_TIMEOUT_MS = 5 * 1000; // délai du test de joignabilité
const PUSH_SETTINGS_CHECK_MS = 30 * 1000; // ouverture des réglages : pas de nouvelle vérification avant ce délai
const PUSH_SW_TIMEOUT_MS = 8 * 1000;
const PUSH_SUBSCRIBE_TIMEOUT_MS = 20 * 1000; // lecture / création de l'abonnement : sans réponse, la passe ne reste pas suspendue


class PushError extends Error {
    constructor(code, detail) {
        super(code);
        this.code = code;     // 'unsupported' | 'denied' | 'sw' | 'subscribe' | 'http' | 'network'
        this.detail = detail;
    }
}

function pushIsSupported() {
    return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
}

// Identifiant aléatoire de l'appareil (16 octets = 22 caractères), créé une fois puis conservé.
function pushGetDeviceId() {
    let id = null;
    try { id = localStorage.getItem(PUSH_DEVICE_ID_KEY); } catch (e) { /* stockage indisponible */ }
    if (id && /^[A-Za-z0-9_-]{22,64}$/.test(id)) return id;
    const bytes = crypto.getRandomValues(new Uint8Array(16));
    id = btoa(String.fromCharCode(...bytes)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    try { localStorage.setItem(PUSH_DEVICE_ID_KEY, id); } catch (e) { /* sera régénéré au prochain appel */ }
    return id;
}

function pushSameKey(existing, wanted) {
    if (!existing) return false;
    const a = new Uint8Array(existing);
    return a.length === wanted.length && a.every((v, i) => v === wanted[i]);
}

// Doit être appelée directement depuis un geste de l'utilisateur (clic) : sur iOS, la demande
// d'autorisation est refusée silencieusement autrement. Aucun « await » avant requestPermission.
// Attend une promesse au plus `ms` : sinon PushError(code). Évite qu'une attente sans fin (réseau absent, autorisation
// modifiée pendant une demande) ne bloque une passe de synchronisation.
function pushWithTimeout(promise, ms, code) {
    let timer;
    const timeout = new Promise((_, reject) => { timer = setTimeout(() => reject(new PushError(code)), ms); });
    return Promise.race([promise, timeout]).finally(() => clearTimeout(timer));
}

async function pushEnsureSubscription() {
    if (!pushIsSupported()) throw new PushError('unsupported');
    let permission = Notification.permission;
    if (permission === 'default') permission = await Notification.requestPermission();
    if (permission !== 'granted') throw new PushError('denied');

    const reg = await pushWithTimeout(navigator.serviceWorker.ready, PUSH_SW_TIMEOUT_MS, 'sw');
    const wanted = pushUrlBase64ToBytes(PUSH_VAPID_PUBLIC_KEY);
    let sub = await pushWithTimeout(reg.pushManager.getSubscription(), PUSH_SUBSCRIBE_TIMEOUT_MS, 'subscribe');
    // Abonnement créé avec une autre clé VAPID : il serait refusé par le serveur, on le refait.
    if (sub && !pushSameKey(sub.options.applicationServerKey, wanted)) {
        await pushWithTimeout(sub.unsubscribe(), PUSH_SUBSCRIBE_TIMEOUT_MS, 'subscribe');
        sub = null;
    }
    if (!sub) sub = await pushWithTimeout(reg.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: wanted }), PUSH_SUBSCRIBE_TIMEOUT_MS, 'subscribe');
    return sub;
}

// ---------- Synchronisation des horaires avec le serveur ----------

// État de la synchronisation : 'unknown' (pas encore tentée) | 'ok' (serveur à jour) | 'pending' (à refaire :
// hors ligne, serveur injoignable) | 'unavailable' (push impossible ici : non pris en charge ou refusé) |
// 'idle' (mode hors ligne, rien à faire).
let pushSyncStatus = 'unknown';
let pushSyncRunning = false;
let pushSyncAgain = false;
let pushRetryTimer = null;
let pushWorkerErrors = 0; // erreurs de suite répondues par le Worker (espacement des nouveaux essais)
let pushLastPassAt = 0; // début de la dernière passe (limite les vérifications à l'ouverture des réglages)

// Horaires à confirmer au serveur : vagues futures pas encore jouées de la période en cours (voir
// alertsPushDesiredTimes). Liste vide en mode hors ligne ou sans période active.
function pushGetDesiredTimes() {
    if (getAlertMode() === 'local') return [];
    if (state.activeType === null || state.startTime === null) return [];
    return alertsPushDesiredTimes(buildServerPlan(state.activeType, state.startTime).waves, isWavePlayed, Date.now());
}

// Change l'état, met à jour l'interface et le minuteur de nouvel essai ; en mode mixte, le Wake Lock dépend
// de cet état : scheduleAlerts() est rappelée pour qu'elle le retienne ou le relâche.
function pushSetSyncStatus(status) {
    const changed = status !== pushSyncStatus;
    pushSyncStatus = status;
    clearTimeout(pushRetryTimer);
    pushRetryTimer = null;
    if (status === 'ok' || status === 'idle') pushWorkerErrors = 0;
    if (status === 'pending') {
        const step = Math.min(Math.max(pushWorkerErrors, 1), PUSH_RETRY_STEPS_MS.length) - 1;
        pushRetryTimer = setTimeout(syncServerPlan, PUSH_RETRY_STEPS_MS[step]);
    }
    if (!changed) return;
    console.log(`[push] Synchronisation serveur : ${status}`);
    renderAlertModeUI();
    if (getAlertMode() === 'mixed' && state.activeType !== null && state.startTime !== null) {
        scheduleAlerts(state.activeType, state.startTime);
    }
}

// Test de joignabilité : GET /health du Worker (route publique, hors limite des 30 appels/h par appareil). En mode
// no-cors la réponse est opaque (statut illisible) : seul un échec réseau ou un dépassement du délai compte comme
// « injoignable » ; un Worker qui répond en erreur n'est vu que lors d'un vrai envoi (/schedule, /cancel).
async function pushServerReachable() {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), PUSH_HEALTH_TIMEOUT_MS);
    try {
        await fetch(PUSH_WORKER_URL + '/health', { method: 'GET', mode: 'no-cors', cache: 'no-store', credentials: 'omit', signal: controller.signal });
        return true;
    } catch (e) {
        return false;
    } finally {
        clearTimeout(timer);
    }
}

// Rien à envoyer : en mode serveur / mixte, « ok » exige un serveur joignable, avec ou sans alerte programmée
// (l'état décrit le mode, pas l'alerte). Un envoi réussi prouve déjà la joignabilité : le test n'est fait qu'ici.
async function pushSettleWithoutSend(mode, settled) {
    pushSetSyncStatus(mode === 'local' || await pushServerReachable() ? settled : 'pending');
}

// Une passe : compare les horaires voulus à ceux déjà confirmés (et l'adresse d'abonnement à celle connue du
// serveur) et n'écrit au serveur qu'en cas de différence. L'état confirmé est dans IndexedDB, partagé avec le
// service worker. Jamais de contact avec le serveur tant que l'utilisateur n'a pas choisi le mode serveur ou mixte.
async function pushSyncOnce() {
    const mode = getAlertMode();
    const settled = mode === 'local' ? 'idle' : 'ok';
    pushLastPassAt = Date.now();
    if (mode !== 'local') {
        if (!pushIsSupported() || Notification.permission !== 'granted') { pushSetSyncStatus('unavailable'); return; }
        // Sans réseau : « en attente », même quand il n'y a rien à envoyer (l'état affiché doit rester vrai).
        // Un réseau présent n'est pas garanti pour autant (wifi sans internet) : seul un envoi le confirme.
        if (navigator.onLine === false) { pushSetSyncStatus('pending'); return; }
    }
    try {
        const desired = pushGetDesiredTimes();
        let saved;
        try {
            saved = await alertsPushStateGet();
        } catch (e) {
            // IndexedDB illisible : en mode hors ligne rien n'a jamais été envoyé au serveur, rien à faire (et rien
            // à réessayer) ; en mode serveur / mixte, la synchronisation est impossible pour l'instant.
            if (mode === 'local') { pushSetSyncStatus('idle'); return; }
            throw e;
        }
        // Le service worker ne lit pas localStorage : l'identifiant d'appareil est copié dans IndexedDB
        const deviceId = pushGetDeviceId();
        if (saved.deviceId !== deviceId) await alertsPushStateUpdate(() => ({ deviceId }));
        try { localStorage.removeItem('pushSyncedTimes'); } catch (e) { /* ancienne clé des beta.10-11, remplacée par l'état IndexedDB */ }
        // Mode serveur / mixte : l'abonnement est établi (ou relu, sans réseau s'il existe) même sans horaire à envoyer
        const sub = mode === 'local' ? null : await pushEnsureSubscription();
        if (saved.times === null && desired.length === 0) { // jamais synchronisé et rien à envoyer : rien à annuler non plus
            await alertsPushStateUpdate(() => ({ times: [] }));
            await pushSettleWithoutSend(mode, settled);
            return;
        }
        // Horaires déjà passés : joués par le serveur, on ne les compare pas. Adresse renouvelée par le
        // navigateur : le serveur garde l'ancienne, il faut la lui renvoyer même si les horaires n'ont pas changé.
        const syncedFuture = saved.times === null ? null : saved.times.filter(x => x > Date.now() + 1000);
        const endpointChanged = sub !== null && saved.endpoint !== null && saved.endpoint !== sub.endpoint;
        if (syncedFuture !== null && alertsPushSameTimes(syncedFuture, desired) && !endpointChanged) {
            await pushSettleWithoutSend(mode, settled);
            return;
        }
        if (navigator.onLine === false) { pushSetSyncStatus('pending'); return; } // (annulation du mode hors ligne, ou réseau perdu entre-temps)
        await alertsPushSync(sub, desired);
        pushSetSyncStatus(settled);
    } catch (e) {
        console.warn('[push] Synchronisation impossible :', e);
        const blocked = e instanceof PushError && (e.code === 'unsupported' || e.code === 'denied');
        if (e && e.code === 'http') pushWorkerErrors++; // le Worker a répondu par une erreur : nouveaux essais espacés
        pushSetSyncStatus(blocked ? 'unavailable' : 'pending');
    }
}

// Point d'entrée : appelée quand le plan change, au changement de mode, au démarrage, au retour au premier
// plan et au retour du réseau. Les appels simultanés sont mis en file : une seule passe à la fois, refaite
// si un nouvel appel est arrivé pendant ce temps.
async function syncServerPlan() {
    if (pushSyncRunning) { pushSyncAgain = true; return; }
    pushSyncRunning = true;
    try {
        do {
            pushSyncAgain = false;
            await pushSyncOnce();
        } while (pushSyncAgain);
    } catch (e) {
        console.error('[push] syncServerPlan :', e);
    } finally {
        pushSyncRunning = false;
    }
}

// Ouverture des réglages : relecture de l'état (autorisation, réseau, abonnement) sans contact avec le serveur,
// sauf s'il y a une différence d'horaires à lui envoyer ; au plus une vérification toutes les 30 s.
function pushCheckOnSettingsOpen() {
    if (getAlertMode() === 'local' || Date.now() - pushLastPassAt < PUSH_SETTINGS_CHECK_MS) return;
    syncServerPlan();
}

window.addEventListener('online', syncServerPlan);
window.addEventListener('offline', syncServerPlan); // l'état passe tout de suite à « en attente »
// Autorisation de notifications changée dans les réglages du navigateur pendant que l'app est ouverte : le cadre, les
// minuteries (retirées ou reprogrammées selon l'autorisation) et la synchronisation suivent tout de suite. Si l'API
// n'existe pas (ex. Safari), l'état est relu aux autres déclencheurs (retour au premier plan, ouverture des réglages).
if (navigator.permissions && navigator.permissions.query) {
    navigator.permissions.query({ name: 'notifications' }).then(status => {
        status.addEventListener('change', () => {
            renderAlertModeUI();
            rescheduleAlertsForActivePeriod();
            syncServerPlan();
        });
    }).catch(() => { /* non pris en charge */ });
}
// Android Chrome : changement de réseau signalé même quand « offline » n'arrive pas (wifi coupé, wifi sans internet).
// Regroupé sur 2 s car l'événement peut se répéter ; sans effet en mode hors ligne.
if (navigator.connection && navigator.connection.addEventListener) {
    let pushConnTimer = null;
    navigator.connection.addEventListener('change', () => {
        if (getAlertMode() === 'local') return;
        clearTimeout(pushConnTimer);
        pushConnTimer = setTimeout(syncServerPlan, 2000);
    });
}
