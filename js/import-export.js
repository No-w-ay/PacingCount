
// ============================================================
// 19. EXPORT CSV
// Nouveau format : Date ISO (AAAA-MM-JJ), colonnes TypeId + TypeLabel.
// Sans BOM UTF-8 : compatible Google Sheets ET Excel moderne.
// La colonne Minutes est conservée pour la lisibilité tableur.
// ============================================================
// Construit la chaîne CSV — séparée du téléchargement pour être réutilisable
// par le repli manuel (voir showManualExportModal()).
function buildCSVString() {
    let csv = "sep=,\n";
    csv += "Date,Start Hour,End Hour,TypeId,TypeLabel,Minutes (rounded)\n";

    let allPeriods = [...state.history];
    if (state.activeType) {
        allPeriods.push({ typeId: state.activeType, start: state.startTime, end: Date.now() });
    }

    allPeriods.forEach(e => {
        const d = new Date(e.start);
        // Format ISO AAAA-MM-JJ : meilleur tri et compatibilité internationale
        const dateStr = `${d.getFullYear()}-${(d.getMonth() + 1).toString().padStart(2, '0')}-${d.getDate().toString().padStart(2, '0')}`;
        const label = getLabelForId(e.typeId);
        const minutes = Math.round((e.end - e.start) / 60000);
        csv += `${dateStr},${formatTime(e.start)},${formatTime(e.end)},${e.typeId},${label},${minutes}\n`;
    });

    return csv;
}

function exportCSV() {
    console.log("[exportCSV] Début de l'export");

    // Détection en amont, pas après-coup — le téléchargement blob est un mécanisme
    // "à l'aveugle" (aucun signal succès/échec renvoyé par le navigateur), donc pas
    // de détection fiable possible une fois la tentative faite. On sait par contre,
    // par construction, que ça échoue dans les navigateurs intégrés connus (Facebook, Reddit, etc.).
    if (isFacebookInAppBrowser()) {
        console.log(`[exportCSV] Navigateur intégré détecté (${getInAppBrowserName()}) — repli manuel direct`);
        showManualExportModal(buildCSVString());
        return;
    }

    try {
        const csv = buildCSVString();

        // BOM UTF-8 : assure la compatibilité Excel (Windows/Mac) et LibreOffice
        // const blob = new Blob(["\uFEFF" + csv], { type: 'text/csv;charset=utf-8;' });  
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });  // colonnes ok Excel et Sheet, mais pas accents
        // const blob = new Blob([csv], { type: 'text/csv;charset=windows-1252;' });  // test pour voir si améliore accents -> NON
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.style.display = 'none';
        a.href = url;
        a.download = `pacing_export_${getLocalISODate()}.csv`;

        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);

        // Event export-csv pour statistiques GoatCounter
        //if (window.goatcounter && navigator.onLine) {
        //    window.goatcounter.count({ path: 'export-csv' });
        //}

        // Event export-csv pour statistiques GoatCounter
        if (navigator.onLine) {
            sendToGoatCounter('export-csv');
        }

        console.log("[exportCSV] Export terminé");
    } catch (err) {
        console.error("[exportCSV] Erreur :", err);
    }
}

// ============================================================
// 19a. EXPORT JSON (sauvegarde complète)
// Miroir direct des structures internes, sans transformation (voir synthèse notes/événements,
// §4) : ce qui est exporté = ce qui existe en mémoire à cet instant. Contrairement au CSV
// (périodes seules), contient aussi les événements journaliers, la définition des tags et la
// configuration des types. Les alertes et préférences d'affichage (propres à l'appareil) ne
// sont PAS exportées. Cas d'un navigateur intégré (webview) : pas de traitement particulier
// ici pour l'instant (décision reportée) — le téléchargement y est tenté normalement.
// ============================================================
const JSON_EXPORT_FORMAT_VERSION = 1; // incrémenter si la structure du fichier change de façon incompatible

function buildJSONExport() {
    // Périodes : historique tel quel (champ `note` conservé s'il existe) + période active
    // exportée comme période close (end = maintenant), comme le fait buildCSVString().
    const periodData = state.history.map(e => ({ ...e }));
    if (state.activeType !== null && state.startTime !== null) {
        periodData.push({ typeId: state.activeType, start: state.startTime, end: Date.now() });
    }
    return {
        format: 'pacingcount-export',
        formatVersion: JSON_EXPORT_FORMAT_VERSION,
        exportedAt: new Date().toISOString(),
        appVersion: APP_VERSION,
        periodData,
        dailyData,
        eventTags: settings.eventTags,
        typesConfig: {
            activeProfile: settings.activeProfile,
            types: settings.types
        }
    };
}

// Nom du fichier de l'export JSON (téléchargement).
function getJSONExportFileName() {
    return `pacing_export_${getLocalISODate()}.json`;
}

// Date locale du jour au format AAAA-MM-JJ, sans « / » (valide comme nom de fichier). Sert aux noms des
// fichiers d'export (JSON et CSV) et au titre du partage : tout est en date locale, jamais en UTC
// (toISOString() donnerait la veille entre minuit et 1 h / 2 h du matin).
function getLocalISODate() {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

// Nom du fichier partagé : « .json.txt », voir shareJSON().
function getJSONShareFileName() {
    return getJSONExportFileName() + '.txt';
}

function exportJSON() {
    console.log("[exportJSON] Début de l'export");
    try {
        const json = JSON.stringify(buildJSONExport());
        const blob = new Blob([json], { type: 'application/json;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');

        a.style.display = 'none';
        a.href = url;
        a.download = getJSONExportFileName();

        document.body.appendChild(a);
        a.click();
        setTimeout(() => {
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }, 100);

        recordJSONExport();
        if (navigator.onLine) sendToGoatCounter('export-json');
        console.log("[exportJSON] Export terminé");
    } catch (err) {
        console.error("[exportJSON] Erreur :", err);
    }
}

// ============================================================
// 19b. RAPPEL DE SAUVEGARDE ET PARTAGE DU FICHIER JSON (0.9.31-beta.2)
// NOMS : malgré son nom historique (backupReminder*, #backupReminderModal, backup-reminder-*), le modal est le
// modal « Sauvegarder » général : ouvert par le rappel (showBackupReminder) ou par le bouton « Sauvegarder »
// de l'Historique (openBackupModal, mode manuel). BACKUP_LAST_EXPORT_KEY est écrit par un export ET par un
// partage abouti (« dernier export ou partage »).
// Le rappel PROPOSE d'exporter ; l'application ne sauvegarde jamais toute seule (legal.txt, point 3).
//   - Réglages : settings.backupReminderEnabled (booléen, activé par défaut) et
//     settings.backupReminderDays (entier >= 1, 7 par défaut). Non exportés (propres à l'appareil).
//   - Deux repères en localStorage (hors export) : BACKUP_LAST_EXPORT_KEY (instant du dernier export
//     JSON réussi, par Exporter OU Partager, quel que soit le bouton d'origine) et
//     BACKUP_REMINDER_SHOWN_KEY (instant du dernier affichage du modal : au plus un par jour calendaire).
//   - Le rappel est dû si : réglage actif, au moins une donnée, pas déjà montré aujourd'hui, et le
//     délai (jours calendaires depuis le dernier export, sinon depuis la plus ancienne donnée) atteint
//     X jours. Le jour n'est marqué que quand le modal est réellement affiché : s'il est empêché,
//     il reste dû et revient au prochain retour au premier plan ; « Plus tard » veut dire demain.
//   - Déclencheurs : fin de la séquence de démarrage (showStartupToasts) et chaque retour visible
//     (scheduleBackupReminder() : une comparaison, au plus un minuteur de ~5 s). Au moment d'afficher,
//     la garde isUiBusyForUpdatePrompt() (index.html) refuse tout affichage par-dessus une autre fenêtre.
//   - Partage : feuille de partage du système (Web Share, fichier). Exige un clic de l'utilisateur et
//     un appareil qui accepte le fichier : sinon le bouton Partager n'est pas proposé.
// Test en console : localStorage.setItem('lastExportJSONAt', String(Date.now() - 8 * 86400000));
//                   localStorage.removeItem('backupReminderShownAt'); scheduleBackupReminder();
// ============================================================
const BACKUP_REMINDER_DEFAULT_DAYS = 7;
const BACKUP_REMINDER_DELAY_MS = 5000;               // décalage après le retour au premier plan
const BACKUP_LAST_EXPORT_KEY = 'lastExportJSONAt';
const BACKUP_REMINDER_SHOWN_KEY = 'backupReminderShownAt';
let _backupReminderTimer = null;
let _jsonShareBusy = false;

function readStoredTimestamp(key) {
    try {
        const n = parseInt(localStorage.getItem(key), 10);
        return Number.isFinite(n) && n > 0 ? n : null;
    } catch (e) {
        return null;
    }
}

function writeStoredTimestamp(key) {
    try {
        localStorage.setItem(key, String(Date.now()));
    } catch (e) {
        console.log(`[Backup] ${key} non mémorisé :`, e && e.message); // sans gravité : le rappel reviendra
    }
}

// Appelée après un export JSON réussi (téléchargement déclenché, ou partage abouti).
function recordJSONExport() {
    writeStoredTimestamp(BACKUP_LAST_EXPORT_KEY);
}

// Compte ce que contiendrait un export JSON maintenant (mêmes règles que l'aperçu de l'import :
// summarizeImportData ; période active comptée comme dans buildJSONExport).
function getBackupSummary() {
    const periods = state.history.slice();
    if (state.activeType !== null && state.startTime !== null) {
        periods.push({ typeId: state.activeType, start: state.startTime, end: Date.now() });
    }
    return summarizeImportData(periods, dailyData);
}

// Texte des comptes (« 957 période(s) · 12 note(s) · 22 événement(s) »), calculé à l'appel :
// modal de sauvegarde et message du partage (compté au moment du partage, comme le fichier).
function getBackupCountsText() {
    const s = getBackupSummary();
    return t('importJsonCounts', { p: s.periods, n: s.notes, e: s.events });
}

// Vrai si l'appareil sait partager un fichier (feuille de partage du système). Indicatif seulement :
// canShare() ne voit pas tous les refus (ex. Chrome et application/json), d'où le message de shareJSON().
function canShareJSONFile() {
    try {
        if (typeof navigator.share !== 'function' || typeof navigator.canShare !== 'function' || typeof File !== 'function') return false;
        return !!navigator.canShare({ files: [new File(['{}'], 'test.json.txt', { type: 'text/plain' })] });
    } catch (e) {
        return false;
    }
}

// Partage le fichier JSON. À appeler directement depuis un clic (geste utilisateur exigé : rien
// d'asynchrone avant navigator.share). Retourne 'done' (partage abouti), 'cancelled' (feuille fermée,
// ou second clic ignoré) ou 'failed' (partage impossible : l'appelant affiche un message, JAMAIS de
// repli silencieux vers un téléchargement). Le fichier est de type text/plain (« .json.txt ») :
// Chrome (Android et Windows) refuse application/json avec NotAllowedError « Permission denied »,
// sans que canShare() le signale. Le contenu reste du JSON ; l'import reconnaît le format par le contenu.
async function shareJSON() {
    if (_jsonShareBusy) return 'cancelled'; // un partage est déjà en cours : pas de second appel
    _jsonShareBusy = true;
    console.log('[shareJSON] Début du partage');
    try {
        const file = new File([JSON.stringify(buildJSONExport())], getJSONShareFileName(), { type: 'text/plain' });
        if (typeof navigator.canShare !== 'function' || !navigator.canShare({ files: [file] })) {
            console.log('[shareJSON] Partage de fichier indisponible');
            if (navigator.onLine) sendToGoatCounter('share-json-failed');
            return 'failed';
        }
        // Objet / corps préremplis (ce que l'application de destination en fait dépend d'elle :
        // Outlook sous Windows ignore l'objet).
        await navigator.share({
            files: [file],
            // Date ISO locale (AAAA-MM-JJ), sans « / » : certaines applis (Google Drive) reprennent le titre comme nom de fichier.
            title: t('backupShareTitle', { date: getLocalISODate() }),
            text: t('backupShareText', { file: file.name, counts: getBackupCountsText(), tab: t('timeline'), action: t('importAny') })
        });
        recordJSONExport();
        if (navigator.onLine) sendToGoatCounter('share-json');
        console.log('[shareJSON] Partage terminé');
        return 'done';
    } catch (err) {
        if (err && err.name === 'AbortError') {
            console.log('[shareJSON] Partage annulé');
            return 'cancelled';
        }
        console.error('[shareJSON] Partage impossible :', err);
        if (navigator.onLine) sendToGoatCounter('share-json-failed');
        return 'failed';
    } finally {
        _jsonShareBusy = false;
    }
}

// Jours calendaires entiers entre deux instants (heure locale). Math.round absorbe les jours de
// 23 h / 25 h des changements d'heure ; aucun calcul du type « jour + 24 h ».
function calendarDaysBetween(fromMs, toMs) {
    const a = new Date(fromMs);
    const b = new Date(toMs);
    const da = new Date(a.getFullYear(), a.getMonth(), a.getDate());
    const db = new Date(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((db - da) / 86400000);
}

function getBackupReminderDays() {
    const n = parseInt(settings.backupReminderDays, 10);
    return Number.isFinite(n) && n >= 1 ? n : BACKUP_REMINDER_DEFAULT_DAYS;
}

// Y a-t-il quelque chose à sauvegarder ? (période, période active, note ou événement journalier)
function hasBackupData() {
    return state.history.length > 0 || state.activeType !== null || Object.keys(dailyData).length > 0;
}

// Point de départ du délai : dernier export JSON, sinon début de la plus ancienne donnée.
function getBackupReferenceTime() {
    const last = readStoredTimestamp(BACKUP_LAST_EXPORT_KEY);
    if (last) return last;
    let oldest = null;
    state.history.forEach(p => { if (oldest === null || p.start < oldest) oldest = p.start; });
    if (state.activeType !== null && state.startTime !== null && (oldest === null || state.startTime < oldest)) oldest = state.startTime;
    if (oldest === null) {
        Object.keys(dailyData).forEach(k => {
            const ms = new Date(k + 'T00:00:00').getTime(); // clés AAAA-MM-JJ
            if (Number.isFinite(ms) && (oldest === null || ms < oldest)) oldest = ms;
        });
    }
    return oldest;
}

// Nombre de jours écoulés si le rappel est dû, sinon null.
function getBackupReminderAge() {
    if (!settings.backupReminderEnabled) return null;
    const shown = readStoredTimestamp(BACKUP_REMINDER_SHOWN_KEY);
    if (shown && new Date(shown).toDateString() === new Date().toDateString()) return null; // déjà montré aujourd'hui
    if (!hasBackupData()) return null;
    const ref = getBackupReferenceTime();
    if (ref === null) return null;
    const days = calendarDaysBetween(ref, Date.now());
    return days >= getBackupReminderDays() ? days : null;
}

// Appelée au démarrage (fin de séquence) et à chaque retour visible : une comparaison, au plus un minuteur.
function scheduleBackupReminder() {
    if (_backupReminderTimer) return; // déjà armé
    if (getBackupReminderAge() === null) return;
    _backupReminderTimer = setTimeout(runBackupReminder, BACKUP_REMINDER_DELAY_MS);
}

// Appelée quand la page quitte le premier plan : le rappel reste dû, réarmé au retour visible.
function cancelBackupReminder() {
    if (_backupReminderTimer) { clearTimeout(_backupReminderTimer); _backupReminderTimer = null; }
}

function runBackupReminder() {
    _backupReminderTimer = null;
    if (document.visibilityState !== 'visible') return;
    const days = getBackupReminderAge();
    if (days === null) return; // plus dû (export entre-temps, réglage coupé)
    if (isUiBusyForUpdatePrompt()) {
        console.log('[Backup] Rappel dû, interface occupée — au prochain retour au premier plan');
        return;
    }
    showBackupReminder(days);
}

// `days` : jours depuis le dernier export (rappel). `manual` : ouvert depuis l'Historique
// (bouton « Sauvegarder ») : pas de « demain » ni de « Ne plus me rappeler », et le jour n'est
// pas marqué (ce n'est pas un rappel ; c'est la date du dernier export qui le rend non dû).
function showBackupReminder(days, manual) {
    const modal = document.getElementById('backupReminderModal');
    if (!modal) return;
    const last = readStoredTimestamp(BACKUP_LAST_EXPORT_KEY);
    const neverExported = !last; // date inconnue : aucun export ni partage enregistré (pas forcément « jamais sauvegardé »)
    if (days === null || days === undefined) days = last ? calendarDaysBetween(last, Date.now()) : null;
    const canShare = canShareJSONFile();
    let ageText;
    if (neverExported) ageText = t('backupReminderBodyUnknown');
    else if (days <= 0) ageText = t('backupReminderBodyToday');
    else if (days === 1) ageText = t('backupReminderBodyOne');
    else ageText = t('backupReminderBodyMany', { n: days });

    document.getElementById('backup-reminder-modal-title').innerText = t('backupReminderModalTitle');
    document.getElementById('backup-reminder-modal-body').innerText = ageText;
    document.getElementById('backup-reminder-modal-counts').innerText =
        t('backupReminderContains', { counts: getBackupCountsText() });
    const shareBlock = document.getElementById('backup-reminder-share-block');
    shareBlock.style.display = canShare ? '' : 'none';
    document.getElementById('backup-reminder-btn-share').innerText = t('backupReminderShare');
    document.getElementById('backup-reminder-share-desc').innerText = t('backupReminderShareDesc');
    document.getElementById('backup-reminder-share-error').style.display = 'none';
    document.getElementById('backup-reminder-btn-export').innerText = t('exportJson');
    document.getElementById('backup-reminder-export-desc').innerText =
        t(canShare ? 'backupReminderExportDesc' : 'backupReminderExplainNoShare');
    document.getElementById('backup-reminder-btn-later').innerText = t(manual ? 'btnClose' : 'backupReminderLater');
    document.getElementById('backup-reminder-stop-wrap').style.display = manual ? 'none' : '';
    document.getElementById('backup-reminder-btn-stop').innerText = t('backupReminderStop');
    document.getElementById('backup-reminder-btn-ok').innerText = t('backupReminderOk');
    document.getElementById('backup-reminder-modal-main').style.display = 'block';
    document.getElementById('backup-reminder-modal-done').style.display = 'none';

    modal.style.display = 'flex';
    if (!manual) writeStoredTimestamp(BACKUP_REMINDER_SHOWN_KEY); // le jour n'est marqué que maintenant : le modal est affiché
    console.log(`[Backup] ${manual ? 'Sauvegarde manuelle' : 'Rappel affiché'} — ${neverExported ? 'jamais exporté' : 'dernier export il y a ' + days + ' j'}, partage ${canShare ? 'proposé' : 'indisponible'}`);
}

// Bouton « Sauvegarder » de l'Historique : ouvre le modal de sauvegarde en mode manuel.
function openBackupModal() {
    showBackupReminder(null, true);
}

function closeBackupReminder() {
    const modal = document.getElementById('backupReminderModal');
    if (modal) modal.style.display = 'none';
}

function backupReminderExport() {
    exportJSON();
    closeBackupReminder();
}

async function backupReminderShare() {
    const errEl = document.getElementById('backup-reminder-share-error');
    if (errEl) errEl.style.display = 'none';
    const status = await shareJSON();
    if (status === 'done') {
        closeBackupReminder();
    } else if (status === 'failed' && errEl) { // le modal reste ouvert, avec un message : pas de repli silencieux
        errEl.innerText = t('backupReminderShareFailed', { btn: t('exportJson') });
        errEl.style.display = 'block';
    } // 'cancelled' : le modal reste ouvert, sans message
}

function backupReminderStop() {
    settings.backupReminderEnabled = false;
    safeSave('pacingSettings', JSON.stringify(settings));
    renderBackupReminderSettings();
    document.getElementById('backup-reminder-modal-done-text').innerText = t('backupReminderStopped');
    document.getElementById('backup-reminder-modal-main').style.display = 'none';
    document.getElementById('backup-reminder-modal-done').style.display = 'block';
}

// --- Réglages : ligne « Me rappeler de sauvegarder après X jours » + ON/OFF ---
function renderBackupReminderSettings() {
    const btn = document.getElementById('backup-reminder-toggle');
    if (!btn) return;
    const on = !!settings.backupReminderEnabled;
    btn.classList.toggle('on', on);
    btn.setAttribute('aria-checked', String(on));
    document.getElementById('backup-reminder-before').innerText = t('backupReminderBefore');
    const nDays = getBackupReminderDays();
    document.getElementById('backup-reminder-after').innerText = t(nDays === 1 ? 'backupReminderAfterOne' : 'backupReminderAfter');
    const input = document.getElementById('backup-reminder-days');
    input.value = nDays;
    input.disabled = !on;
    document.getElementById('backup-reminder-row').style.opacity = on ? '' : '0.5';
}

function toggleBackupReminder() {
    settings.backupReminderEnabled = !settings.backupReminderEnabled;
    safeSave('pacingSettings', JSON.stringify(settings));
    renderBackupReminderSettings();
}

function onBackupReminderDaysChange() {
    const n = parseInt(document.getElementById('backup-reminder-days').value, 10);
    if (Number.isFinite(n) && n >= 1) {
        settings.backupReminderDays = n;
        safeSave('pacingSettings', JSON.stringify(settings));
    }
    renderBackupReminderSettings(); // valeur illisible ou < 1 : retour à la valeur précédente
}

// ============================================================
// ⚠️ EXPORT MANUEL (navigateurs intégrés) — OUTIL DE DÉPANNAGE, PRATIQUEMENT INUTILISÉ
// Ce qu'il fait : dans un navigateur intégré (Facebook, Reddit…), le téléchargement de fichier
//   par blob échoue ("Impossible de charger la page"). Ce modal affiche donc le CSV en texte
//   à copier/coller.
// Pourquoi il est quasi inutilisé : un splash bloquant empêche tout nouvel utilisateur d'utiliser
//   l'app dans une webview, et les anciens utilisateurs webview ont migré. Seul le contournement
//   des 7 taps (attachFacebookBlockDebugBypass) permet encore d'y saisir des données.
// Où il reste branché (contextes webview uniquement) : détection au début de exportCSV() (donc
//   le bouton "Export CSV partiel" des Réglages), écran d'export du cas webview avec données
//   (renderFacebookExportScreen), carte Réglages tier F.
// Les boutons d'export généraux (footer, toasts de stockage, mise à jour, iOS) appellent
//   exportJSON() directement et ne passent PAS par ici : ils ne fonctionnent donc pas dans un
//   webview. Voulu (simplicité, comportement identique sur toutes les plateformes).
// Code volontairement conservé.
// ============================================================

// ============================================================
// 19c. REPLI EXPORT MANUEL (navigateurs intégrés — Facebook, Reddit, WhatsApp, etc.)
// Le presse-papier est lui-même documenté comme bloqué dans ce contexte (bug connu,
// certains navigateurs intégrés Android) — donc bouton "Copier" en tentative best-effort seulement,
// la vraie garantie reste le texte affiché en clair, sélectionnable manuellement,
// qui ne dépend d'aucune API susceptible d'être bridée.
// ============================================================

function showManualExportModal(csv) {
    const filename = `pacing_export_${getLocalISODate()}.csv`;
    document.getElementById('manual-export-instructions').innerHTML =
        t('manualExportInstructions', { filename });
    const textarea = document.getElementById('manual-export-textarea');
    textarea.value = csv;
    document.getElementById('manualExportModal').style.display = 'flex';

    // Sélectionne tout le texte au premier tap/clic — facilite la copie manuelle
    textarea.onclick = () => textarea.select();
    setTimeout(() => textarea.select(), 50); // sélection immédiate à l'ouverture aussi

    if (navigator.onLine) sendToGoatCounter('export-csv-manual-fallback');
}

function closeManualExportModal() {
    document.getElementById('manualExportModal').style.display = 'none';
}

// Tentative presse-papier — best-effort, peut échouer silencieusement selon le contexte
// (voir commentaire de section ci-dessus). Le texte affiché reste la vraie garantie.
async function copyManualExportText() {
    const textarea = document.getElementById('manual-export-textarea');
    textarea.select();
    try {
        await navigator.clipboard.writeText(textarea.value);
        const btn = document.getElementById('manual-export-copy-btn');
        const original = btn.textContent;
        btn.textContent = t('manualExportCopied');
        setTimeout(() => { btn.textContent = original; }, 2000);
    } catch (e) {
        console.warn('[showManualExportModal] Copie presse-papier échouée (attendu dans ce contexte) :', e);
    }
}

// ============================================================
// 20. IMPORT CSV
// Détecte automatiquement l'ancien format (JJ/MM/AAAA, colonne Type texte)
// et le nouveau format (AAAA-MM-JJ, colonnes TypeId + TypeLabel).
// Résolution : TypeId en priorité, puis label en fallback.
// Affiche un tableau de correspondance avant de confirmer l'import.
// ============================================================

// Parsing d'une date CSV : détecte automatiquement le format ancien ou nouveau
function parseCSVDate(dateStr, timeStr) {
    const parts = dateStr.split(/[-\/]/);
    if (parts.length !== 3) return NaN;
    let y, m, d;
    // Format ISO AAAA-MM-JJ : l'année est en premier (4 chiffres)
    if (parts[0].length === 4) {
        [y, m, d] = parts;
    } else {
        // Ancien format JJ/MM/AAAA : le jour est en premier
        [d, m, y] = parts;
    }

    const [hr, min, sec = '0'] = timeStr.split(':');
    return new Date(parseInt(y), parseInt(m) - 1, parseInt(d),
        parseInt(hr), parseInt(min), parseInt(sec)).getTime();

}

// Stockage temporaire des données en attente de confirmation utilisateur
let pendingImportData = null; // tableau de périodes parsées { key, start, end }
let pendingImportMapping = null; // correspondance clé → résolution de type

function importCSV(event) {
    const file = event.target.files[0];
    if (!file) return;
    console.log(`[importCSV] Lecture du fichier : ${file.name}`);
    const reader = new FileReader();

    reader.onload = function (e) {
        try {
            const text = e.target.result;

            const lines = text.split('\n')
                .map(l => l.trim().replace(/^\uFEFF/, ''))  // retire le BOM éventuel
                .filter(l => l && !l.startsWith('sep='));   // ignore la ligne sep= si présente

            /*     const lines = text.split('\n')
                     .map(l => l.trim().replace(/^\uFEFF/, '')) // retire le BOM éventuel
                     .filter(l => l);
                 */

            if (lines.length < 2) throw new Error("Fichier vide");

            // Lecture des en-têtes pour déterminer le format (robuste à l'ordre des colonnes)
            const header = lines[0].split(',').map(h => h.trim().toLowerCase());
            const iDate = header.indexOf('date');

            //const iDebut = header.indexOf('debut');
            //const iFin = header.indexOf('fin');
            const iDebut = header.indexOf('start hour') !== -1 ? header.indexOf('start hour') : header.indexOf('debut');
            const iFin = header.indexOf('end hour') !== -1 ? header.indexOf('end hour') : header.indexOf('fin');

            const iTypeId = header.indexOf('typeid');
            // 'typelabel' (nouveau format) ou 'type' (ancien format)
            const iTypeLabel = header.indexOf('typelabel') !== -1
                ? header.indexOf('typelabel')
                : header.indexOf('type');

            const importedPeriods = [];
            const typesSeen = {}; // clé unique → infos de résolution du type

            for (let i = 1; i < lines.length; i++) {
                const cols = lines[i].split(',');
                if (cols.length < 3) continue;

                // Lecture des colonnes (avec fallback sur position fixe si en-têtes absents)
                const dateStr = cols[iDate !== -1 ? iDate : 0].trim();
                const debutStr = cols[iDebut !== -1 ? iDebut : 1].trim();
                const finStr = cols[iFin !== -1 ? iFin : 2].trim();

                const start = parseCSVDate(dateStr, debutStr);
                const end = parseCSVDate(dateStr, finStr);
                if (isNaN(start) || isNaN(end) || start >= end) continue;

                let csvTypeId = null;
                let csvLabel = null;

                if (iTypeId !== -1 && cols[iTypeId]) {
                    const parsed = parseInt(cols[iTypeId].trim());
                    if (!isNaN(parsed)) csvTypeId = parsed;
                }
                if (iTypeLabel !== -1 && cols[iTypeLabel]) {
                    csvLabel = cols[iTypeLabel].trim();
                }

                // Clé unique pour identifier ce type dans le fichier
                const key = csvTypeId !== null ? `id_${csvTypeId}` : `label_${csvLabel}`;

                if (!typesSeen[key]) {
                    let resolved = null;

                    // Résolution par typeId en priorité — actifs et inactifs inclus
                    if (csvTypeId !== null) {
                        resolved = settings.types.find(t => t.id === csvTypeId) || null;
                    }
                    // Fallback par label normalisé (casse et accents insensibles)
                    if (!resolved && csvLabel) {
                        resolved = settings.types.find(t =>
                            normalizeTypeLabel(t.label) === normalizeTypeLabel(csvLabel)
                        ) || null;
                    }

                    typesSeen[key] = {
                        csvTypeId,
                        csvLabel: csvLabel || `Type ${csvTypeId}`,
                        resolvedId: resolved ? resolved.id : null,
                        resolvedLabel: resolved ? resolved.label : null,
                        resolvedActive: resolved ? resolved.active : null,
                        isNew: !resolved
                    };
                }

                importedPeriods.push({ key, start, end });
            }

            if (importedPeriods.length === 0) throw new Error("Aucune période valide trouvée");

            console.log(`[importCSV] ${importedPeriods.length} périodes parsées, ${Object.keys(typesSeen).length} types détectés`);

            pendingImportData = importedPeriods;
            pendingImportMapping = typesSeen;
            showImportModal();

        } catch (err) {
            alert(t('importError'));
            console.error("[importCSV] Erreur :", err);
        }
        event.target.value = ''; // Reset du champ fichier pour permettre un re-import du même fichier
    };

    reader.readAsText(file, 'UTF-8');
    // reader.readAsText(file, 'windows-1252'); // test
}

// ------------------------------------------------------------
// Correspondance des types (partagée : import CSV et Fusionner JSON)
// Une entrée de correspondance décrit un type du fichier : { csvTypeId, csvLabel, resolvedId[, count] }.
// ------------------------------------------------------------

// Normalisation pour comparaison accent+casse insensible
function normalizeTypeLabel(s) {
    return (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
}

// Labels connus de l'ancien typeId 3 avant migration v0.9.24
const OLD_TYPE3_LABELS = ["Non couché", "Not lying down", "Niet liggend"];

// Détermine la cible d'un type du fichier et si c'est une correspondance exacte
// ✅ = typeId identique ET label normalisé identique
// 🔍 = tout le reste
function resolveTypeTarget(m) {
    const normCsv = normalizeTypeLabel(m.csvLabel);

    // ✅ Exact : même typeId ET même label normalisé
    if (m.csvTypeId !== null && m.resolvedId === m.csvTypeId) {
        const appType = settings.types.find(tp => tp.id === m.csvTypeId);
        if (appType && normalizeTypeLabel(appType.label) === normCsv) {
            return { targetId: m.csvTypeId, isExact: true };
        }
    }

    // 🔍 Migration connue : ancien label type 3 → type 4
    if (m.csvTypeId === 3 && OLD_TYPE3_LABELS.some(l => normalizeTypeLabel(l) === normCsv)) {
        if (settings.types.find(tp => tp.id === 4)) return { targetId: 4, isExact: false };
    }

    // 🔍 Label normalisé identique, typeId différent (actifs en priorité)
    const labelMatchActive = settings.types.find(tp =>
        tp.active && normalizeTypeLabel(tp.label) === normCsv && tp.id !== m.csvTypeId);
    if (labelMatchActive) return { targetId: labelMatchActive.id, isExact: false };

    const labelMatchInactive = settings.types.find(tp =>
        !tp.active && normalizeTypeLabel(tp.label) === normCsv && tp.id !== m.csvTypeId);
    if (labelMatchInactive) return { targetId: labelMatchInactive.id, isExact: false };

    // 🔍 typeId identique mais label différent (déjà dans resolvedId)
    if (m.resolvedId) return { targetId: m.resolvedId, isExact: false };

    // 🔍 Aucune correspondance → Ignorer
    return { targetId: null, isExact: false };
}

// Construit les options du select (tous les types, actifs et inactifs)
function buildTypeSelectOptions(selectedId) {
    let opts = settings.types.map(tp => {
        const sel = selectedId === tp.id ? ' selected' : '';
        const inactifNote = tp.active ? '' : ` ${t('typeInactivePlaceholder')}`;
        // Format #N pour les ids dans les options
        return `<option value="${tp.id}"${sel}>${escapeHtml(tp.label || '') || t('typeNoNameOption')}${inactifNote} #${tp.id}</option>`;
    }).join('');
    const ignoreSel = selectedId === null ? ' selected' : '';
    opts += `<option value="ignore"${ignoreSel}>${t('importIgnoreOption')}</option>`;
    return opts;
}

// Couleur de la flèche → selon le type cible (grise si Ignorer ou null)
function typeArrowColor(targetId) {
    return targetId !== null ? getColorForId(targetId) : '#666';
}

// Couleur de la bordure du select : un seul gris #666 pour inactif ET ignorer
function typeBorderColor(targetId) {
    if (targetId === null) return '#666';
    const tp = settings.types.find(tp => tp.id === targetId);
    return tp?.active ? getColorForId(targetId) : '#666';
}

// Tableau de correspondance : `entries` = [[clé, entrée], …] déjà triées ; `targetOf(clé, entrée)`
// donne la cible initiale du select. Les ids des select / flèches sont `${selPrefix}${clé}` et
// `${arrowPrefix}${clé}` ; `onchangeFn` est le nom du gestionnaire appelé avec la clé.
function buildTypeMappingTableHTML(entries, selPrefix, arrowPrefix, onchangeFn, targetOf) {
    let tableRows = '';
    entries.forEach(([key, m]) => {
        const targetId = targetOf(key, m);
        const icon = resolveTypeTarget(m).isExact ? '✅' : '🔍';
        // #N grisé via span opacity:0.65
        const idStr = m.csvTypeId !== null
            ? ` <span style="opacity:0.65">#${m.csvTypeId}</span>` : '';
        const countStr = m.count !== undefined
            ? ` <span style="opacity:0.65">· ${t('importJsonPeriodsCount', { n: m.count })}</span>` : '';
        tableRows += `
                    <tr>
                        <td style="padding:3px 3px 3px 0; font-size:0.83rem; width:1px; white-space:nowrap;">${icon}</td>
                        <td style="padding:3px 0; font-size:0.83rem;">
                            ${escapeHtml(m.csvLabel || '')}${idStr}${countStr}
                        </td>
                        <td style="padding:3px 4px; color:${typeArrowColor(targetId)}; font-weight:bold;"
                            id="${arrowPrefix}${key}">→</td>
                        <td style="padding:3px 0;">
                            <select id="${selPrefix}${key}"
                                style="font-size:0.82rem; background:var(--input-bg,#222);
                                       color:var(--text-color); border:2px solid ${typeBorderColor(targetId)};
                                       border-radius:4px; padding:3px 5px; width:100%;
                                       outline:none;"
                                onchange="${onchangeFn}('${key}')">
                                ${buildTypeSelectOptions(targetId)}
                            </select>
                        </td>
                    </tr>`;
    });
    return `
                <table style="width:100%; border-collapse:collapse;">
                    <colgroup>
                        <col>
                        <col>
                        <col style="width:1px">
                        <col style="width:40%">
                    </colgroup>
                    <thead>
                        <tr style="opacity:0.55; border-bottom:1px solid #444; font-size:0.78rem;">
                            <th></th>
                            <th style="padding:3px 0; text-align:left;">${t('importFileHeader')}</th>
                            <th></th>
                            <th style="padding:3px 4px; text-align:left;">${t('importAppHeader')}</th>
                        </tr>
                    </thead>
                    <tbody>${tableRows}</tbody>
                </table>`;
}

// Met à jour couleurs de bordure et de flèche après un changement de sélection
function updateTypeSelectStyle(selId, arrowId) {
    const sel = document.getElementById(selId);
    const arrow = document.getElementById(arrowId);
    if (!sel || !arrow) return;
    const targetId = sel.value === 'ignore' ? null : parseInt(sel.value);
    sel.style.borderColor = typeBorderColor(targetId);
    arrow.style.color = typeArrowColor(targetId);
}

// Analyse des sélections courantes : types du fichier fusionnés vers un même type de l'app
// (fusions = [[idCible, [libellés]], …], seulement si plusieurs) et correspondances toutes exactes.
function analyzeTypeMapping(entries, selPrefix) {
    const targets = {};
    let allExact = true;
    entries.forEach(([key, m]) => {
        const sel = document.getElementById(`${selPrefix}${key}`);
        if (!sel) return;
        if (sel.value === 'ignore') { allExact = false; return; }
        if (!targets[sel.value]) targets[sel.value] = [];
        targets[sel.value].push(m.csvLabel || key);
        const appType = settings.types.find(tp => tp.id === parseInt(sel.value));
        const isExact = appType && parseInt(sel.value) === m.csvTypeId
            && normalizeTypeLabel(appType.label) === normalizeTypeLabel(m.csvLabel);
        if (!isExact) allExact = false;
    });
    const fusions = Object.entries(targets).filter(([, labels]) => labels.length > 1);
    return { fusions, allExact };
}

// Affiche le modal d'import avec le tableau de correspondances des types.
// Chaque type du fichier a un <select> pré-rempli automatiquement si possible :
//   - correspondance exacte par typeId ou label → sélectionné automatiquement
//   - migration connue (ancien id 3 + label standard) → redirigé vers id 4
//   - type non reconnu → "Ignorer" pré-sélectionné, ⚠️ visible
// processImport() lit les valeurs des selects au moment du clic.
function showImportModal() {
    console.log("[showImportModal] Affichage du modal de confirmation");

    // Tri des entrées par csvTypeId croissant (sans id à la fin)
    const sortedEntries = Object.entries(pendingImportMapping).sort(([, a], [, b]) => {
        const ai = a.csvTypeId ?? 9999;
        const bi = b.csvTypeId ?? 9999;
        return ai - bi;
    });

    const keptName = escapeHtml(getProfileDisplayName(settings.activeProfile));
    document.getElementById('import-mapping-table').innerHTML = `
                <p style="font-size:0.85rem; opacity:0.9; margin:0 0 6px 0;">${t('importJsonProfileKept', { name: keptName })}</p>
                <p style="font-size:0.85rem; opacity:0.9; margin:0 0 10px 0;">${t('importMappingDesc')} ${t('importMappingLegend')}</p>` + buildTypeMappingTableHTML(sortedEntries, 'import-select-', 'arrow-', 'onImportSelectChange',
        (key, m) => resolveTypeTarget(m).targetId);

    checkImportFusion();
    document.getElementById('importModal').style.display = 'flex';
}

function onImportSelectChange(key) {
    updateTypeSelectStyle(`import-select-${key}`, `arrow-${key}`);
    checkImportFusion();
}

function processImport(mode) {
    console.log(`[processImport] Mode : ${mode}`);
    try {
        if (!pendingImportData || !pendingImportMapping) return;

        // Lecture des selects pour construire le mapping final (clé → typeId cible ou null)
        const finalMapping = {};
        Object.keys(pendingImportMapping).forEach(key => {
            const sel = document.getElementById(`import-select-${key}`);
            const val = sel ? sel.value : 'ignore';
            finalMapping[key] = val === 'ignore' ? null : parseInt(val);
        });

        // Résolution finale : conversion clé → typeId concret. Types ignorés exclus.
        const resolvedPeriods = pendingImportData
            .map(p => {
                const targetId = finalMapping[p.key];
                if (targetId === null || targetId === undefined) return null;
                return { typeId: targetId, start: p.start, end: p.end };
            })
            .filter(p => p !== null);

        if (resolvedPeriods.length === 0) {
            alert(t('importNoPeriods'));
            closeImportModal();
            return;
        }

        const successMessage = t('importSuccessCount', { n: resolvedPeriods.length });

        if (mode === 'replace') {
            reconstructHistory(resolvedPeriods);
            if (navigator.onLine) sendToGoatCounter('import-csv-replace');
            alert(successMessage);
        } else if (mode === 'merge') {
            let basePeriods = [...state.history];
            if (state.activeType !== null) {
                basePeriods.push({ typeId: state.activeType, start: state.startTime, end: Date.now(), isLive: true });
            }
            let finalPeriods = mergeAdjacentPeriods(
                snapAdjacentBorders(applySteamroller(basePeriods, resolvedPeriods), resolvedPeriods)
            );
            reconstructHistory(finalPeriods);
            if (navigator.onLine) sendToGoatCounter('import-csv-merge');
            alert(successMessage);
        }
    } catch (err) {
        console.error("[processImport] Erreur :", err);
    } finally {
        closeImportModal();
    }
}

// Vérifie les sélections courantes : fusions (plusieurs → un) et correspondances exactes.
// Affiche ✅ si tous les types sont résolus exactement, ⚠️ si fusion détectée.
function checkImportFusion() {
    const entries = Object.entries(pendingImportMapping);
    const { fusions, allExact } = analyzeTypeMapping(entries, 'import-select-');
    const notice = document.getElementById('import-merge-notice');

    if (fusions.length > 0) {
        const tp = settings.types.find(tp => tp.id === parseInt(fusions[0][0]));
        const targetLabel = tp ? `"${tp.label}"` : `id ${fusions[0][0]}`;
        notice.style.display = 'block';
        notice.style.color = 'var(--orange-soft)';
        notice.innerHTML = t('importFusionWarning', { target: targetLabel });
    } else if (allExact && entries.length > 0) {
        notice.style.display = 'block';
        notice.style.color = 'var(--green)';
        notice.innerHTML = t('importFusionOk');
    } else {
        notice.style.display = 'none';
    }
}

function closeImportModal() {
    console.log("[closeImportModal] Fermeture du modal d'import");
    const modal = document.getElementById('importModal');
    if (modal) modal.style.display = 'none';
    pendingImportData = null;
    pendingImportMapping = null;
}

// ============================================================
// 20b. IMPORT JSON (sauvegarde complète — Passe 2 du chantier notes/événements)
//
// Le bouton d'import (footer Historique + bloc Réglages) détecte le format PAR LE CONTENU
// (commence par "{" → JSON, sinon CSV) : certains sélecteurs de fichiers Android renvoient
// "text/plain" quelle que soit l'extension. Le modal JSON (#importJsonModal) est
// entièrement distinct du modal CSV (#importModal), aucun code partagé.
//
// Principe directeur :
//   - "Remplacer" : l'app revient à l'état de la sauvegarde. Périodes et jours (événements + notes) :
//     ceux du fichier, vidés si le fichier n'en contient pas ; types : tous ceux du fichier ;
//     tags : ceux du fichier (builtin dans la langue de l'app, builtin manquant remis par défaut).
//     Seules les sections de RÉGLAGES absentes (eventTags, typesConfig) laissent l'app inchangée ;
//   - "Fusionner" : une absence dans le fichier n'efface jamais rien ; sur un désaccord le fichier gagne
//     (périodes, valeur d'un événement, note ; un événement du camp de polarité opposé est retiré de
//     l'app pour ce jour). Les réglages de l'app sont conservés : tags connus gardés, tags inconnus
//     ajoutés, types de l'app jamais modifiés (les périodes du fichier y sont ramenées par le tableau
//     de correspondance, comme l'import CSV).
// Toute la validation se fait en mémoire avant la moindre écriture ; l'écriture est
// protégée par un retour arrière (voir processImportJson / rollbackJsonImport).
// ============================================================

let pendingJsonImport = null; // données validées et nettoyées, en attente de confirmation

const IMPORT_MAX_TYPE_ID = 6;
const IMPORT_FUTURE_TOLERANCE_MS = 5 * 60 * 1000; // marge d'horloge acceptée pour la fin d'une période
const IMPORT_TAG_MODES = ['presence', 'tristate', 'numeric'];
const IMPORT_MAX_DAY_TEXT = 5000;

// Point d'entrée commun du bouton d'import : lit les premiers octets pour deviner le format,
// puis aiguille vers importJSON() ou importCSV() (inchangée) qui relisent le fichier en entier.
function importFile(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = function (e) {
        const head = String(e.target.result || '').replace(/^\uFEFF/, '').trimStart();
        if (head.startsWith('{')) importJSON({ target: input });
        else importCSV({ target: input });
    };
    reader.onerror = function () {
        alert(t('importJsonUnreadable'));
        input.value = '';
    };
    reader.readAsText(file.slice(0, 512), 'UTF-8');
}

// Nettoyage d'un libellé venu d'un fichier (potentiellement d'un tiers) : les libellés sont
// injectés en innerHTML, en attributs title="..." et dans des gestionnaires onclick/onmouse*
// à chaînes JS entre apostrophes — donc < > & " ` \ sont retirés, et l'apostrophe droite est
// remplacée par l'apostrophe typographique (lisible en français, mais inoffensive).
function sanitizeImportedLabel(value, max = 30) {
    if (typeof value !== 'string') return '';
    return value.replace(/[<>&"`\\]/g, '').replace(/'/g, '\u2019').replace(/\s+/g, ' ').trim().slice(0, max);
}

function isValidISODateKey(key) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(key)) return false;
    const [y, m, d] = key.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === d;
}

// Reconnaît un profil prédéfini dans N'IMPORTE LAQUELLE des trois langues (même règle que
// detectProfile() : état actif identique, libellé comparé uniquement pour les slots actifs).
// Évite qu'une sauvegarde exportée depuis une app en anglais soit prise pour un profil
// "Personnalisé" avec des libellés anglais quand on l'importe dans une app française.
function matchProfileAnyLang(types) {
    for (const [profileId, profile] of Object.entries(PROFILES)) {
        if (!profile.types) continue;
        for (const lang of ['fr', 'en', 'nl']) {
            const ok = profile.types.every(pt => {
                const rt = types.find(x => x.id === pt.id);
                if (!rt || rt.active !== pt.active) return false;
                if (!pt.active) return true;
                const ptLabel = typeof pt.label === 'object' ? (pt.label[lang] || '') : (pt.label || '');
                return rt.label === ptLabel;
            });
            if (ok) return { profileId, lang };
        }
    }
    return null;
}

function getProfileDisplayName(profileId) {
    const p = PROFILES[profileId];
    if (!p) return String(profileId);
    return typeof p.name === 'object' ? (p.name[settings.lang] || p.name.fr) : p.name;
}

// Valide et nettoie le contenu d'un fichier JSON — RIEN n'est écrit ici, aucun effet de bord.
// Retourne { ok:false, errorKey } ou { ok:true, data } avec data = { periods, daily, tags,
// types, ignored } où chaque section vaut null si sa clé est ABSENTE du fichier (= "rien à
// remplacer"), et un tableau/objet (éventuellement vide) si la clé est présente.
function validateJSONImport(raw) {
    if (!raw || typeof raw !== 'object' || Array.isArray(raw)
        || raw.format !== 'pacingcount-export'
        || typeof raw.formatVersion !== 'number' || raw.formatVersion < 1) {
        return { ok: false, errorKey: 'importJsonNotPacing' };
    }
    if (raw.formatVersion > JSON_EXPORT_FORMAT_VERSION) return { ok: false, errorKey: 'importJsonTooNew' };

    let ignored = 0;
    const invalid = { ok: false, errorKey: 'importJsonInvalid' };

    // --- Périodes ---
    // Une période ne peut pas se terminer dans le futur : une sauvegarde exportée par un appareil dont
    // l'horloge avance de quelques minutes (période en cours arrêtée à l'export) reste acceptée grâce
    // à une tolérance de 5 minutes, et sa fin est ramenée à « maintenant ». Au-delà, ou si la période
    // commence dans le futur, elle est ignorée (comptée dans « élément(s) ignoré(s) »).
    const nowMs = Date.now();
    let periods = null;
    if ('periodData' in raw) {
        if (!Array.isArray(raw.periodData)) return invalid;
        periods = [];
        raw.periodData.forEach(p => {
            if (p && Number.isInteger(p.typeId) && p.typeId >= 1 && p.typeId <= IMPORT_MAX_TYPE_ID
                && Number.isInteger(p.start) && Number.isInteger(p.end) && p.start > 0 && p.start < p.end
                && p.end <= nowMs + IMPORT_FUTURE_TOLERANCE_MS && p.start < nowMs) {
                // Le champ optionnel `note` n'est volontairement pas repris : reconstructHistory()
                // → closePeriod() le perdrait de toute façon (point déjà noté, à traiter avec la
                // note de période).
                periods.push({ typeId: p.typeId, start: p.start, end: Math.min(p.end, nowMs) });
            } else {
                ignored++;
            }
        });
        // Des périodes présentes mais toutes invalides = fichier abîmé : on refuse plutôt que
        // de risquer, en mode Remplacer, d'effacer l'historique pour rien.
        if (raw.periodData.length > 0 && periods.length === 0) return invalid;
    }

    // --- Définition des tags d'événements ---
    let tags = null;
    if ('eventTags' in raw) {
        if (!Array.isArray(raw.eventTags)) return invalid;
        tags = [];
        const seen = new Set();
        raw.eventTags.forEach(tg => {
            if (!tg || typeof tg.id !== 'string' || !/^[A-Za-z0-9_-]{1,40}$/.test(tg.id)
                || seen.has(tg.id) || !IMPORT_TAG_MODES.includes(tg.mode)) { ignored++; return; }
            seen.add(tg.id);
            tags.push({
                id: tg.id,
                label: sanitizeImportedLabel(tg.label) || tg.id,
                description: sanitizeImportedLabel(tg.description, 200),
                mode: tg.mode,
                // polarity : uniquement 'positive'/'negative' valides, sinon absente (undefined) —
                // jamais crue sur parole au-delà de ces deux valeurs.
                polarity: (tg.polarity === 'positive' || tg.polarity === 'negative') ? tg.polarity : undefined,
                active: tg.active !== false,
                timed: tg.timed === true,
                repeatable: tg.repeatable === true,
                builtin: BUILTIN_EVENT_TAGS.some(d => d.id === tg.id) // jamais cru sur parole
            });
        });
    }

    // Mode de chaque tag connu — priorité : app, puis builtin, puis fichier.
    const tagModeById = {};
    (tags || []).forEach(tg => { tagModeById[tg.id] = tg.mode; });
    BUILTIN_EVENT_TAGS.forEach(d => { tagModeById[d.id] = d.mode; });
    settings.eventTags.forEach(tg => { tagModeById[tg.id] = tg.mode; });

    // --- Données journalières ---
    let daily = null;
    if ('dailyData' in raw) {
        if (!raw.dailyData || typeof raw.dailyData !== 'object' || Array.isArray(raw.dailyData)) return invalid;
        daily = {};
        Object.keys(raw.dailyData).forEach(key => {
            const day = raw.dailyData[key];
            if (!isValidISODateKey(key) || !day || typeof day !== 'object') { ignored++; return; }
            const clean = {};
            // Texte libre du jour : conservé tel quel (longueur limitée) — quiconque l'affichera
            // devra l'échapper (innerText / échappement HTML), jamais en innerHTML brut.
            if (typeof day.text === 'string' && day.text.trim()) clean.text = day.text.slice(0, IMPORT_MAX_DAY_TEXT);
            if (Array.isArray(day.events)) {
                const byTag = new Map();
                day.events.forEach(ev => {
                    const mode = (ev && typeof ev.tagId === 'string') ? tagModeById[ev.tagId] : undefined;
                    if (mode === 'tristate' && (ev.value === 'yes' || ev.value === 'no')) {
                        byTag.set(ev.tagId, { tagId: ev.tagId, value: ev.value });
                    } else if (mode === 'presence' && ev.value === undefined) {
                        // Seule la présence de l'event compte — jamais de value pour ce mode.
                        byTag.set(ev.tagId, { tagId: ev.tagId });
                    } else {
                        ignored++;
                    }
                });
                if (byTag.size > 0) clean.events = [...byTag.values()];
            }
            if (clean.text || clean.events) daily[key] = clean;
        });
    }

    // --- Profil de types ---
    let types = null;
    if ('typesConfig' in raw) {
        const tc = raw.typesConfig;
        if (!tc || typeof tc !== 'object' || !Array.isArray(tc.types)) return invalid;
        const provided = {};
        tc.types.forEach(tp => {
            if (tp && Number.isInteger(tp.id) && tp.id >= 1 && tp.id <= IMPORT_MAX_TYPE_ID && !provided[tp.id]) {
                // Couleurs volontairement ignorées : fixes par typeId, jamais lues d'un fichier.
                provided[tp.id] = { id: tp.id, label: sanitizeImportedLabel(tp.label), active: tp.active === true };
            } else {
                ignored++;
            }
        });
        // Slot non fourni par le fichier → on garde celui de l'app (aucune différence à signaler).
        let resolved = settings.types.map(st => provided[st.id]
            ? { ...provided[st.id] }
            : { id: st.id, label: sanitizeImportedLabel(st.label), active: st.active });
        if (!resolved.some(rt => rt.active)) return invalid; // au moins un type actif, toujours
        const matched = matchProfileAnyLang(resolved);
        if (matched) {
            // Profil prédéfini reconnu : libellés des slots actifs réaffichés dans la langue de l'app.
            resolved = resolved.map(rt => {
                const pt = PROFILES[matched.profileId].types.find(p => p.id === rt.id);
                return (pt && pt.active && typeof pt.label === 'object')
                    ? { ...rt, label: pt.label[settings.lang] || pt.label.fr || rt.label }
                    : rt;
            });
        }
        types = { resolved, profileId: matched ? matched.profileId : 'custom' };
    }

    if (!periods && !daily && !tags && !types) return { ok: false, errorKey: 'importJsonNothing' };
    return { ok: true, data: { periods, daily, tags, types, ignored, typeRows: [] } };
}

// Différences de types à signaler à l'utilisateur. Un type est "pertinent" s'il est actif d'un
// côté OU s'il a des périodes (dans l'app ou dans le fichier) : un type inactif peut avoir des
// données dont le libellé donne le sens (ex. "Sieste" dans l'app, "Douleur" dans le fichier —
// fusionner relirait silencieusement les périodes "Sieste" comme "Douleur"). Un type inactif
// des deux côtés et sans aucune donnée est ignoré (un nom tapé à l'avance ne doit pas alerter).
function computeImportTypeRows(imp) {
    if (!imp.types) return [];
    const appCounts = {};
    state.history.forEach(e => { appCounts[e.typeId] = (appCounts[e.typeId] || 0) + 1; });
    if (state.activeType !== null) appCounts[state.activeType] = (appCounts[state.activeType] || 0) + 1;
    const fileCounts = {};
    (imp.periods || []).forEach(p => { fileCounts[p.typeId] = (fileCounts[p.typeId] || 0) + 1; });

    // Une ligne par type qui existe dans le fichier ou dans l'app (actif, nommé ou porteur de
    // périodes) ; `differs` = le profil change pour ce type. Les emplacements vides des deux côtés sont omis.
    const rows = [];
    imp.types.resolved.forEach(ft => {
        const at = settings.types.find(tp => tp.id === ft.id);
        if (!at) return;
        const aC = appCounts[ft.id] || 0;
        const fC = fileCounts[ft.id] || 0;
        if (!(at.active || ft.active || at.label || ft.label || aC > 0 || fC > 0)) return;
        // Libellé de l'app passé par le même nettoyage que celui du fichier : évite une fausse
        // différence (apostrophe, etc.) quand on réimporte sa propre sauvegarde.
        const appLabel = sanitizeImportedLabel(at.label);
        rows.push({
            id: ft.id,
            differs: !(at.active === ft.active && appLabel === ft.label),
            app: { label: at.label || '', active: at.active, count: aC },
            file: { label: ft.label, active: ft.active, count: fC }
        });
    });
    return rows;
}

// Polarité d'un tag vue de l'import : la définition de l'app prime, à défaut celle du fichier
// (un tag inconnu de l'app y sera ajouté). undefined = tag indépendant.
function importPolarityLookup(imp) {
    const fileTags = {};
    (imp.tags || []).forEach(tg => { fileTags[tg.id] = tg.polarity; });
    return (tagId) => {
        const appTag = settings.eventTags.find(tg => tg.id === tagId);
        return appTag ? appTag.polarity : fileTags[tagId];
    };
}

// Fusion des événements journaliers : par jour ET par tag. Une absence dans le fichier
// n'efface rien ; sur un désaccord (même jour, même tag, valeur différente) le fichier gagne
// et le désaccord est compté. Exclusion par polarité (comme à la saisie manuelle) : si le fichier
// renseigne un événement d'un camp ce jour-là, les événements de l'app du camp opposé sont retirés
// (comptés aussi) — sauf ceux que le fichier renseigne lui-même, qui suivent la règle de la valeur.
// Le fichier n'est jamais modifié : s'il contient les deux camps, ils sont conservés tels quels.
// Pure : retourne une copie, ne modifie pas `base`. `polarityOf(tagId)` → 'positive' | 'negative' | undefined.
function mergeDailyDataInto(base, fileDaily, polarityOf) {
    const result = JSON.parse(JSON.stringify(base));
    let conflicts = 0;
    Object.keys(fileDaily).forEach(key => {
        const f = fileDaily[key];
        const day = result[key] || (result[key] = {});
        if (f.text) day.text = f.text;
        if (f.events) {
            let events = Array.isArray(day.events) ? day.events : [];
            if (polarityOf) {
                const fileTagIds = new Set(f.events.map(fe => fe.tagId));
                const fileCamps = new Set(f.events.map(fe => polarityOf(fe.tagId)).filter(Boolean));
                events = events.filter(ev => {
                    const pol = polarityOf(ev.tagId);
                    if (fileTagIds.has(ev.tagId) || !pol) return true;
                    const opposed = [...fileCamps].some(camp => camp !== pol);
                    if (opposed) conflicts++;
                    return !opposed;
                });
            }
            f.events.forEach(fe => {
                const ex = events.find(e => e.tagId === fe.tagId);
                if (!ex) events.push({ tagId: fe.tagId, value: fe.value });
                else if (ex.value !== fe.value) { ex.value = fe.value; conflicts++; }
            });
            day.events = events;
        }
    });
    return { result, conflicts };
}

function importJSON(event) {
    const input = event.target;
    const file = input.files[0];
    if (!file) return;
    console.log(`[importJSON] Lecture du fichier : ${file.name}`);
    const reader = new FileReader();
    reader.onload = function (e) {
        try {
            const raw = JSON.parse(String(e.target.result).replace(/^\uFEFF/, ''));
            const res = validateJSONImport(raw);
            if (!res.ok) {
                alert(t(res.errorKey));
            } else {
                pendingJsonImport = res.data;
                pendingJsonImport.fileName = file.name; // affiché dans le modal (échappé là-bas)
                showImportJsonModal();
            }
        } catch (err) {
            console.error('[importJSON] Erreur :', err);
            alert(t('importJsonUnreadable'));
        }
        input.value = ''; // permet de ré-importer le même fichier
    };
    reader.onerror = function () {
        alert(t('importJsonUnreadable'));
        input.value = '';
    };
    reader.readAsText(file, 'UTF-8');
}

// Tableau des différences de types (modal JSON) — n'apparaît que s'il y en a.
function buildImportTypeDiffHTML(imp) {
    const cell = (x) => {
        const name = x.active
            ? (x.label || t('typeNoNameOption'))
            : (x.label ? `${x.label} ${t('typeInactivePlaceholder')}` : t('typeInactivePlaceholder'));
        const count = x.count > 0
            ? `<br><span style="opacity:0.65; font-size:0.75rem;">${t('importJsonPeriodsCount', { n: x.count })}</span>`
            : '';
        return escapeHtml(name) + count;
    };
    const rows = imp.typeRows.map(d => `
                <tr>
                    <td style="padding:4px 6px 4px 0; font-size:0.83rem; white-space:nowrap; vertical-align:top;"><span style="color:${getColorForId(d.id)};">●</span> #${d.id}</td>
                    <td style="padding:4px 6px; font-size:0.83rem; vertical-align:top;">${cell(d.file)}</td>
                    <td style="padding:4px 0; font-size:0.83rem; vertical-align:top;">${cell(d.app)}</td>
                </tr>`).join('');
    const sentence = t('importJsonTypesTitle', {
        file: escapeHtml(getProfileDisplayName(imp.types.profileId)),
        app: escapeHtml(getProfileDisplayName(settings.activeProfile))
    });
    return `
                <p style="font-size:0.85rem; margin:0 0 8px 0; color:var(--orange-soft);">${sentence} <button type="button" id="import-types-toggle" aria-expanded="false" onclick="toggleImportTypeTable()" style="background:none; border:none; color:#fff; font-family:monospace; font-size:1.05rem; font-weight:normal; cursor:pointer; padding:4px 8px; margin:-4px 0;">[+]</button></p>
                <div id="import-types-table" style="display:none;">
                    <table style="width:100%; border-collapse:collapse;">
                        <thead>
                            <tr style="opacity:0.55; border-bottom:1px solid #444; font-size:0.78rem;">
                                <th></th>
                                <th style="padding:3px 6px; text-align:left;">${t('importFileHeader')}</th>
                                <th style="padding:3px 0; text-align:left;">${t('importAppHeader')}</th>
                            </tr>
                        </thead>
                        <tbody>${rows}</tbody>
                    </table>
                </div>`;
}

// [+] / [-] : affiche ou masque le tableau des types (écran 1 du modal JSON)
function toggleImportTypeTable() {
    const box = document.getElementById('import-types-table');
    const btn = document.getElementById('import-types-toggle');
    if (!box || !btn) return;
    const open = box.style.display === 'none';
    box.style.display = open ? 'block' : 'none';
    btn.textContent = open ? '[-]' : '[+]';
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
}

// « Forces en présence » du modal : plage de dates, nombre de périodes, de notes et
// d'événements. periods / daily valent null si la section est absente (affichée « — »).
// Une période qui finit pile à minuit compte pour la veille (end − 1 ms).
function summarizeImportData(periods, daily) {
    let from = Infinity, to = -Infinity;
    const take = (a, b) => { if (a < from) from = a; if (b > to) to = b; };
    if (periods) periods.forEach(p => take(p.start, p.end - 1));
    let notes = null, events = null;
    if (daily) {
        notes = 0;
        events = 0;
        Object.keys(daily).forEach(key => {
            const [y, m, d] = key.split('-').map(Number);
            const ts = new Date(y, m - 1, d).getTime();
            take(ts, ts);
            if (daily[key].text) notes++;
            if (Array.isArray(daily[key].events)) events += daily[key].events.length;
        });
    }
    return {
        from: isFinite(from) ? from : null,
        to: isFinite(to) ? to : null,
        periods: periods ? periods.length : null,
        notes,
        events
    };
}

// Bloc d'affichage d'un côté (fichier ou application). `label` est un texte de traduction ;
// `nameHtml` (optionnel) est du HTML déjà échappé, affiché en monospace non gras après le libellé.
function buildImportSummaryHTML(label, s, nameHtml, noteHtml) {
    const num = (v) => (v === null ? '—' : v);
    const locale = getLocale();
    const fmt = (ts) => new Date(ts).toLocaleDateString(locale);
    // Plage sans mots (« a → b ») ; un seul jour : une seule date ; aucune donnée datée : « — »
    let range = '—';
    if (s.from !== null) {
        const f = fmt(s.from), e = fmt(s.to);
        range = f === e ? f : t('importJsonRange', { from: f, to: e });
    }
    return `
                <div style="font-size:0.9rem; line-height:1.5; margin:0 0 12px 0;">
                    <div style="word-break:break-all;"><span style="font-weight:bold; color:#fff;">${label}</span>${nameHtml ? ` <span style="font-family:monospace; font-weight:normal; color:var(--beige-light);">${nameHtml}</span>` : ''}</div>
                    <div style="opacity:0.7;">
                        <div>${range}</div>
                        <div>${t('importJsonCounts', { p: num(s.periods), n: num(s.notes), e: num(s.events) })}</div>
                    </div>
                    ${noteHtml ? `<div style="color:var(--orange-soft);">${noteHtml}</div>` : ''}
                </div>`;
}

// Le modal JSON se déroule en deux écrans : (1) état des lieux + choix du mode, (2) vérification
// du mode choisi (avant → après, avertissements) avec Retour / Annuler. Les chiffres sont calculés
// une seule fois à l'ouverture (imp.ctx) ; les deux écrans ne font que les afficher.
function showImportJsonModal() {
    const imp = pendingJsonImport;
    if (!imp) return;
    imp.typeRows = computeImportTypeRows(imp);
    imp.typeMap = buildJsonTypeMap(imp);
    imp.typeChoices = {}; // choix de l'utilisateur dans le tableau de correspondance (Fusionner)

    // Application : historique + période en cours (arrêtée « maintenant » pour le décompte) + jours
    const appPeriods = state.history.slice();
    if (state.activeType !== null && state.startTime !== null) {
        appPeriods.push({ typeId: state.activeType, start: state.startTime, end: Date.now() });
    }
    imp.ctx = {
        hasTypeDiff: imp.typeRows.some(r => r.differs),
        fileSummary: summarizeImportData(imp.periods, imp.daily),
        appSummary: summarizeImportData(appPeriods, dailyData),
        // Périodes obtenues après Remplacer : le fichier, recoupé à minuit comme le fait closePeriod()
        afterPeriods: imp.periods ? imp.periods.reduce((n, p) => n + splitPeriodIntoDayFragments(p.start, p.end).length, 0) : 0,
        lostPeriods: imp.periods ? 0 : appPeriods.length, // fichier sans section périodes : tout l'historique est effacé
        appPeriods,
        mergeOverwrite: computeMergeOverwrite(imp, appPeriods, getJsonMergePeriods(imp))
    };
    renderImportJsonChoose();
    document.getElementById('importJsonModal').style.display = 'flex';
    console.log(`[importJSON] Modal affiché — périodes:${imp.periods ? imp.periods.length : '-'} jours:${imp.daily ? Object.keys(imp.daily).length : '-'} diffTypes:${imp.typeRows.filter(r => r.differs).length} écrasements:${imp.ctx.mergeOverwrite.p}/${imp.ctx.mergeOverwrite.n}/${imp.ctx.mergeOverwrite.e}`);
}

function setImportJsonBody(html) {
    document.getElementById('import-json-body').innerHTML = html;
    const box = document.querySelector('#importJsonModal .modal-content');
    if (box) box.scrollTop = 0;
}

// Fusionner : ce que le fichier écrase dans l'application. Périodes de l'app dont une partie est recouverte
// par une période du fichier d'un AUTRE type (même type = rien ne change, comme en réimportant sa propre
// sauvegarde), notes de l'app qui diffèrent de celle du fichier le même jour, événements (même jour, même
// tag) dont la valeur diffère ou qui sont retirés par l'exclusion de polarité. `filePeriods` : périodes
// du fichier déjà ramenées aux types de l'app (voir getJsonMergePeriods), null si le fichier n'en a pas.
function computeMergeOverwrite(imp, appPeriods, filePeriods) {
    let p = 0, n = 0;
    if (filePeriods && filePeriods.length > 0) {
        // Union triée des périodes du fichier, par type
        const byType = {};
        filePeriods.forEach(x => (byType[x.typeId] = byType[x.typeId] || []).push([x.start, x.end]));
        const unions = {};
        Object.keys(byType).forEach(id => {
            const union = [];
            byType[id].sort((a, b) => a[0] - b[0]).forEach(([s, e]) => {
                const last = union[union.length - 1];
                if (last && s <= last[1]) last[1] = Math.max(last[1], e); else union.push([s, e]);
            });
            unions[id] = union;
        });
        // Recherche dichotomique : premier intervalle qui finit après le début de la période de l'app
        const overlaps = (union, a) => {
            let lo = 0, hi = union.length;
            while (lo < hi) { const mid = (lo + hi) >> 1; if (union[mid][1] > a.start) hi = mid; else lo = mid + 1; }
            return lo < union.length && union[lo][0] < a.end;
        };
        appPeriods.forEach(a => {
            if (Object.keys(unions).some(id => Number(id) !== a.typeId && overlaps(unions[id], a))) p++;
        });
    }
    const e = imp.daily ? mergeDailyDataInto(dailyData, imp.daily, importPolarityLookup(imp)).conflicts : 0;
    if (imp.daily) {
        Object.keys(imp.daily).forEach(key => {
            const fText = imp.daily[key].text;
            const aText = dailyData[key] && dailyData[key].text;
            if (fText && aText && fText !== aText) n++;
        });
    }
    return { p, n, e };
}

// Fusionner : correspondance entre les types utilisés par les périodes du fichier et ceux de l'app,
// avec la même logique que l'import CSV (resolveTypeTarget). Le tableau n'est proposé que si au moins un
// type ne correspond pas exactement (id ET libellé) ; sinon les périodes gardent leur numéro de type.
function buildJsonTypeMap(imp) {
    const entries = {};
    if (!imp.types || !imp.periods) return { entries, needsTable: false };
    const counts = {};
    imp.periods.forEach(p => { counts[p.typeId] = (counts[p.typeId] || 0) + 1; });
    Object.keys(counts).forEach(id => {
        const typeId = Number(id);
        const ft = imp.types.resolved.find(x => x.id === typeId);
        const at = settings.types.find(x => x.id === typeId);
        const label = ft && ft.label ? ft.label : `Type ${typeId}`;
        // Libellé de l'app passé par le même nettoyage que celui du fichier (apostrophe…) : évite une
        // fausse différence quand on réimporte sa propre sauvegarde.
        const sameAsApp = at && sanitizeImportedLabel(at.label) === label;
        entries[`id_${typeId}`] = {
            csvTypeId: typeId,
            csvLabel: sameAsApp ? at.label : label,
            resolvedId: at ? at.id : null,
            count: counts[id]
        };
    });
    const needsTable = Object.values(entries).some(m => !resolveTypeTarget(m).isExact);
    return { entries, needsTable };
}

// Type de l'app visé pour un type du fichier : choix de l'utilisateur, sinon cible par défaut
// (null = ignorer). Sans tableau (profils identiques ou fichier sans réglages de types) : même numéro.
function getJsonTypeTarget(imp, typeId) {
    const key = `id_${typeId}`;
    if (key in imp.typeChoices) return imp.typeChoices[key];
    const m = imp.typeMap.entries[key];
    return m ? resolveTypeTarget(m).targetId : typeId;
}

// Périodes du fichier ramenées aux types de l'app (celles dont le type est ignoré sont écartées).
function getJsonMergePeriods(imp) {
    if (!imp.periods) return null;
    const out = [];
    imp.periods.forEach(p => {
        const target = getJsonTypeTarget(imp, p.typeId);
        if (target !== null) out.push({ ...p, typeId: target });
    });
    return out;
}

function onJsonTypeSelectChange(key) {
    const imp = pendingJsonImport;
    const sel = document.getElementById(`json-select-${key}`);
    if (!imp || !sel) return;
    imp.typeChoices[key] = sel.value === 'ignore' ? null : parseInt(sel.value);
    updateTypeSelectStyle(`json-select-${key}`, `json-arrow-${key}`);
    refreshJsonMergeWarnings();
}

// Met à jour, sur l'écran 2 de Fusionner, l'avertissement « écrasés » et celui de fusion de types
// (appelée à l'affichage et à chaque changement du tableau de correspondance).
function refreshJsonMergeWarnings() {
    const imp = pendingJsonImport;
    if (!imp) return;
    const ow = computeMergeOverwrite(imp, imp.ctx.appPeriods, getJsonMergePeriods(imp));
    imp.ctx.mergeOverwrite = ow;
    const owEl = document.getElementById('import-json-overwrite');
    if (owEl) {
        const any = ow.p + ow.n + ow.e > 0;
        owEl.style.display = any ? 'block' : 'none';
        owEl.textContent = any ? t('importJsonMergeOverwritten', { p: ow.p, n: ow.n, e: ow.e }) : '';
    }
    const fuEl = document.getElementById('import-json-fusion');
    if (fuEl) {
        const { fusions } = analyzeTypeMapping(Object.entries(imp.typeMap.entries), 'json-select-');
        if (fusions.length > 0) {
            const tp = settings.types.find(x => x.id === parseInt(fusions[0][0]));
            fuEl.style.display = 'block';
            // Le libellé passe par une fonction de remplacement : un « $ » n'y est pas interprété
            fuEl.textContent = t('importFusionWarning', { target: '@@T@@' }).replace('@@T@@', () => tp ? `"${tp.label}"` : `id ${fusions[0][0]}`);
        } else {
            fuEl.style.display = 'none';
        }
    }
}

// Écran 1 : forces en présence, profils, choix du mode
function renderImportJsonChoose() {
    const imp = pendingJsonImport;
    if (!imp) return;
    const c = imp.ctx;
    const infoStyle = 'font-size:0.85rem; margin:0 0 6px 0; opacity:0.9;';

    let html = `<h3 style="margin-top:0;">${t('importJsonTitle')}</h3>`;
    html += buildImportSummaryHTML(t('importJsonFileLabel'), c.fileSummary, escapeHtml(imp.fileName || ''),
        imp.ignored > 0 ? t('importJsonIgnored', { n: imp.ignored }) : '');
    html += buildImportSummaryHTML(t('importJsonAppTitle'), c.appSummary);
    // Profils : une ligne si identiques, sinon le tableau des différences. Rien si le fichier n'a pas de typesConfig.
    if (c.hasTypeDiff) html += buildImportTypeDiffHTML(imp);
    else if (imp.types) html += `<p style="${infoStyle}">${t('importJsonProfileSame', { name: getProfileDisplayName(settings.activeProfile) })}</p>`;
    html += `<div style="border-top:1px solid #444; margin:16px 0;"></div>`;

    html += `<button class="export-btn" style="background:var(--red); margin-bottom:6px;" onclick="renderImportJsonConfirm('replace')">${t('importJsonContinueReplace')}</button>`;
    html += `<p style="${infoStyle}">${t('importJsonReplaceDetail')}</p>`;
    html += `<button class="export-btn" style="background:var(--blue); margin:16px 0 6px 0;" onclick="renderImportJsonConfirm('merge')">${t('importJsonContinueMerge')}</button>`;
    html += `<p style="${infoStyle}">${t('importJsonMergeDetail')}</p>`;
    html += `<button class="export-btn" style="background:#444; margin-top:16px;" onclick="closeImportJsonModal()">${t('btnCancel')}</button>`;
    setImportJsonBody(html);
}

// Tableau « maintenant → après » (Remplacer) : l'après est le contenu du fichier, section absente = 0.
function buildImportBeforeAfterHTML(now, after, profile) {
    const n = (v) => (v === null ? 0 : v);
    const row = (label, a, b) => `
                        <tr>
                            <td style="padding:3px 6px 3px 0;">${label}</td>
                            <td style="padding:3px 6px; text-align:right;">${n(a)}</td>
                            <td style="padding:3px 6px; text-align:center; opacity:0.6;">→</td>
                            <td style="padding:3px 0; text-align:right; font-weight:bold;">${n(b)}</td>
                        </tr>`;
    return `
                <table style="width:100%; max-width:340px; border-collapse:collapse; font-size:0.9rem; margin:0 0 12px 0;">
                    <thead>
                        <tr style="opacity:0.55; border-bottom:1px solid #444; font-size:0.78rem;">
                            <th></th>
                            <th style="padding:3px 6px; text-align:right;">${t('importJsonColNow')}</th>
                            <th></th>
                            <th style="padding:3px 0; text-align:right;">${t('importJsonColAfter')}</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${row(t('importJsonRowPeriods'), now.periods, after.periods)}
                        ${row(t('importJsonRowNotes'), now.notes, after.notes)}
                        ${row(t('importJsonRowEvents'), now.events, after.events)}
                        ${profile ? `<tr>
                            <td style="padding:3px 6px 3px 0; vertical-align:top;">${t('importJsonRowProfile')}</td>
                            <td colspan="3" style="padding:3px 0; text-align:right; font-size:0.78rem; line-height:1.3;">${escapeHtml(profile.from)} → <b>${escapeHtml(profile.to)}</b></td>
                        </tr>` : ''}
                    </tbody>
                </table>`;
}

// Écran 2 : vérification du mode choisi ('replace' | 'merge'), puis confirmation
function renderImportJsonConfirm(mode) {
    const imp = pendingJsonImport;
    if (!imp) return;
    const c = imp.ctx;
    const replace = mode === 'replace';
    const infoStyle = 'font-size:0.85rem; margin:0 0 6px 0; opacity:0.9;';
    const warnStyle = 'font-size:0.85rem; margin:0 0 6px 0; color:var(--orange-soft);';

    let html = `<h3 style="margin-top:0;">${t(replace ? 'importJsonConfirmReplaceTitle' : 'importJsonConfirmMergeTitle')}</h3>`;
    if (replace) {
        const profile = imp.types
            ? { from: getProfileDisplayName(settings.activeProfile), to: getProfileDisplayName(imp.types.profileId) }
            : null;
        html += buildImportBeforeAfterHTML(c.appSummary, { ...c.fileSummary, periods: c.afterPeriods }, profile);
        if (c.lostPeriods > 0) html += `<p style="${warnStyle}">${t('importJsonReplaceLostPeriods', { n: c.lostPeriods })}</p>`;
        const ap = c.appSummary;
        if (ap.periods + ap.notes + ap.events > 0) {
            html += `<p style="${warnStyle}">${t('importJsonReplaceOverwritten', { p: ap.periods, n: ap.notes, e: ap.events })}${imp.types ? ' ' + t('importJsonProfileApplied') : ''}</p>`;
        }
    } else {
        if (imp.typeMap.needsTable) {
            const sorted = Object.entries(imp.typeMap.entries).sort(([, a], [, b]) => a.csvTypeId - b.csvTypeId);
            const keptName = escapeHtml(getProfileDisplayName(settings.activeProfile));
            html += `<p style="${infoStyle}">${t('importJsonProfileKept', { name: keptName })}</p>`;
            html += `<p style="${infoStyle}">${t('importMappingDesc')} ${t('importMappingLegend')}</p>`;
            html += `<div style="margin-bottom:16px;">${buildTypeMappingTableHTML(sorted, 'json-select-', 'json-arrow-', 'onJsonTypeSelectChange',
                (key, m) => getJsonTypeTarget(imp, m.csvTypeId))}</div>`;
            html += `<p id="import-json-fusion" style="${warnStyle} display:none;"></p>`;
        }
        html += `<p id="import-json-overwrite" style="${warnStyle} display:none;"></p>`;
    }
    html += `<button class="export-btn" style="background:${replace ? 'var(--red)' : 'var(--blue)'}; margin:12px 0 0 0;" onclick="processImportJson('${mode}')">${t(replace ? 'importJsonReplaceBtn' : 'importMergeBtn')}</button>`;
    html += `<p style="${warnStyle} margin-top:8px;">${t('importJsonIrreversible')}</p>`;
    // Libellé partagé avec les modals de mise à jour : « Exporter mes données (.json) » (la clé dit « avant mise à jour »)
    html += `<button class="export-btn btn-save" style="margin:4px 0 0 0;" onclick="exportBackupFromImportModal(this)">${t('btnExportBeforeUpdate')}</button>`;
    html += `<div style="display:flex; gap:8px; margin-top:12px;">
                    <button class="export-btn" style="background:#333; margin:0; flex:1;" onclick="renderImportJsonChoose()">${t('importJsonBack')}</button>
                    <button class="export-btn" style="background:#444; margin:0; flex:1;" onclick="closeImportJsonModal()">${t('btnCancel')}</button>
                </div>`;
    setImportJsonBody(html);
    if (!replace) refreshJsonMergeWarnings();
}

// Exporte l'état actuel (même fichier que l'export habituel) sans quitter le modal d'import.
function exportBackupFromImportModal(btn) {
    exportJSON();
    btn.disabled = true;
    btn.textContent = t('importJsonExported');
}

function closeImportJsonModal() {
    const modal = document.getElementById('importJsonModal');
    if (modal) modal.style.display = 'none';
    pendingJsonImport = null;
}

// Applique le profil de types du fichier — Remplacer uniquement (Fusionner ne modifie jamais les types
// de l'app). Tous les types du fichier ; un type que le fichier ne fournit pas, ou identique, reste intact
// (comparaison sur le libellé nettoyé, comme computeImportTypeRows). Recalcule le profil actif avec
// detectProfile() au lieu de croire le fichier, et crée le snapshot "Personnalisé" si besoin (même règle
// que saveSettings(), qu'on ne peut pas appeler ici car elle relit les champs de saisie).
function applyImportedTypes(imp) {
    imp.types.resolved.forEach(rt => {
        const st = settings.types.find(x => x.id === rt.id);
        if (!st) return;
        if (st.active === rt.active && sanitizeImportedLabel(st.label) === rt.label) return;
        st.label = rt.label;
        st.active = rt.active;
    });
    settings.labels = getActiveTypes().map(tp => tp.label);
    const detected = detectProfile();
    if (detected === 'custom') {
        if (!settings.customProfiles) settings.customProfiles = [];
        settings.customProfiles[0] = { name: 'Personnalisé', types: JSON.parse(JSON.stringify(settings.types)) };
    }
    settings.activeProfile = detected;
}

// Définition des tags : Fusionner → on n'ajoute que les tags inconnus (l'app gagne pour les
// tags qu'elle connaît : sinon une sauvegarde anglaise renommerait "MPE" en "PEM" sur un
// téléphone français). Remplacer → tags du fichier, mais les tags builtin sont reconstruits
// dans la langue de l'app, et tout builtin manquant est ré-ajouté.
function applyImportedEventTags(imp, mode) {
    if (!imp.tags) return;
    if (mode === 'merge') {
        imp.tags.forEach(ft => {
            if (!settings.eventTags.some(tg => tg.id === ft.id)) settings.eventTags.push({ ...ft });
        });
        return;
    }
    const next = imp.tags.map(ft => {
        const def = BUILTIN_EVENT_TAGS.find(d => d.id === ft.id);
        return def ? { ...buildEventTagFromBuiltin(def, settings.lang), active: ft.active } : { ...ft };
    });
    BUILTIN_EVENT_TAGS.forEach(def => {
        if (!next.some(tg => tg.id === def.id)) next.push(buildEventTagFromBuiltin(def, settings.lang));
    });
    settings.eventTags = next;
}

// Remplacer : écarte les événements dont le tag n'existe plus dans les réglages appliqués
// (la validation accepte aussi les tags connus de l'app, qui peuvent disparaître avec ce remplacement),
// puis les jours devenus vides. Sans cela, ces événements resteraient stockés mais invisibles.
function dropEventsOfUnknownTags(daily) {
    const known = new Set(settings.eventTags.map(tg => tg.id));
    const out = {};
    Object.keys(daily).forEach(key => {
        const day = daily[key];
        const events = Array.isArray(day.events) ? day.events.filter(ev => known.has(ev.tagId)) : [];
        const clean = {};
        if (day.text) clean.text = day.text;
        if (events.length > 0) clean.events = events;
        if (clean.text || clean.events) out[key] = clean;
    });
    return out;
}

// Retour arrière complet (mémoire + localStorage) si une écriture échoue en cours d'import
// (typiquement quota dépassé) : jamais de réglages du fichier avec un historique de l'app.
function rollbackJsonImport(raw, mem) {
    // Deux passes : si un état intermédiaire dépasse le quota, la clé qui a échoué est
    // retentée une fois les autres restaurées (l'état final, lui, est celui d'avant l'import).
    let pending = [['pacingSettings', raw.settings], ['pacingDailyData', raw.daily], ['pacingState', raw.state]];
    for (let attempt = 0; attempt < 2 && pending.length > 0; attempt++) {
        const failed = [];
        pending.forEach(([key, val]) => {
            try {
                if (val === null) localStorage.removeItem(key);
                else localStorage.setItem(key, val);
            } catch (e) {
                failed.push([key, val]);
            }
        });
        pending = failed;
    }
    if (pending.length > 0) console.error('[rollbackJsonImport] Restauration localStorage incomplète :', pending.map(x => x[0]));
    settings = mem.settings;
    dailyData = mem.dailyData;
    state = mem.state;
    // reconstructHistory() a pu reprogrammer/annuler des alertes : on remet celles de l'état restauré.
    if (state.activeType !== null && state.startTime !== null) {
        const savedSent = [...(state.sentAlerts || [])];
        scheduleAlerts(state.activeType, state.startTime);
        state.sentAlerts = savedSent;
        saveState();
    } else {
        cancelAlerts();
        releaseWakeLock();
    }
    refreshAfterJsonImport();
}

function refreshAfterJsonImport() {
    renderMeasureButtons();
    renderTypesSettings();
    renderProfileSelector();
    updateUI();
    const activeId = document.querySelector('.page.active')?.id;
    if (activeId === 'page-results') {
        populateResultsMonthDropdown();
        updateResultsNavButtons();
        updateResultsFooterRange();
        renderDailyCharts();
        renderWeeklyCharts();
        renderResults();
    } else if (activeId === 'page-timeline') {
        populateHistoryDropdowns();
        updateNavButtons();
        renderTimelineChart();
        renderHistory();
    }
}

// mode : 'replace' | 'merge'. Ordre d'écriture : réglages → jours → périodes.
function processImportJson(mode) {
    const imp = pendingJsonImport;
    if (!imp) return;
    console.log(`[processImportJson] Mode : ${mode}`);

    // Copies de sécurité (localStorage brut + mémoire) pour un retour arrière en cas d'échec.
    const raw = {
        settings: localStorage.getItem('pacingSettings'),
        daily: localStorage.getItem('pacingDailyData'),
        state: localStorage.getItem('pacingState')
    };
    const mem = {
        settings: JSON.parse(JSON.stringify(settings)),
        dailyData: JSON.parse(JSON.stringify(dailyData)),
        state: JSON.parse(JSON.stringify(state))
    };

    const replace = mode === 'replace';
    // Fusionner : périodes du fichier ramenées aux types de l'app (tableau de correspondance)
    const mergePeriods = replace ? null : getJsonMergePeriods(imp);
    const mergeDays = !replace && imp.daily ? Object.keys(imp.daily).length : 0;
    if (!replace && imp.periods && mergePeriods.length === 0 && mergeDays === 0) {
        // Tous les types du fichier sont ignorés et il n'y a ni note ni événement : rien à fusionner
        alert(t('importNoPeriods'));
        closeImportJsonModal();
        return;
    }
    let alertsAffected = false;
    try {
        // 1. Réglages : profil de types (Remplacer uniquement) + définition des tags
        const applyTypes = replace && !!imp.types;
        if (applyTypes) {
            applyImportedTypes(imp);
            alertsAffected = syncAlertsWithTypes(false); // écrit avec les réglages plus bas
        }
        applyImportedEventTags(imp, mode);
        if (applyTypes || imp.tags) localStorage.setItem('pacingSettings', JSON.stringify(settings));

        // 2. Événements journaliers — Remplacer : le fichier, même s'il n'en contient pas (= vidé)
        if (replace || imp.daily) {
            dailyData = replace
                ? dropEventsOfUnknownTags(JSON.parse(JSON.stringify(imp.daily || {})))
                : mergeDailyDataInto(dailyData, imp.daily, importPolarityLookup(imp)).result;
            localStorage.setItem('pacingDailyData', JSON.stringify(dailyData));
        }

        // 3. Périodes (même chaîne que l'import CSV : steamroller → snap → merge)
        //    Remplacer : le fichier, même s'il n'en contient pas (= vidé)
        if (replace || imp.periods) {
            if (replace) {
                reconstructHistory((imp.periods || []).map(p => ({ ...p })));
            } else if (mergePeriods.length > 0) {
                const basePeriods = [...state.history];
                if (state.activeType !== null) {
                    basePeriods.push({ typeId: state.activeType, start: state.startTime, end: Date.now(), isLive: true });
                }
                const incoming = mergePeriods.map(p => ({ ...p }));
                reconstructHistory(mergeAdjacentPeriods(
                    snapAdjacentBorders(applySteamroller(basePeriods, incoming), incoming)
                ));
            }
            // saveState()/safeSave() ne lèvent pas d'erreur (simple toast) : on vérifie l'écriture.
            if (localStorage.getItem('pacingState') !== JSON.stringify(state)) {
                throw new Error('pacingState non écrit (quota ?)');
            }
        }
    } catch (err) {
        console.error('[processImportJson] Échec — retour arrière :', err);
        rollbackJsonImport(raw, mem);
        alert(t('importJsonWriteError'));
        closeImportJsonModal();
        return;
    }

    refreshAfterJsonImport();
    if (alertsAffected) rescheduleAlertsForActivePeriod();
    if (navigator.onLine) sendToGoatCounter('import-json-' + mode); // mode : 'replace' | 'merge'
    const p = replace ? (imp.periods ? imp.periods.length : 0) : (mergePeriods ? mergePeriods.length : 0);
    const sum = summarizeImportData(null, imp.daily); // mêmes comptes que l'écran 1
    closeImportJsonModal();
    alert(t('importJsonSuccess', { p, n: sum.notes || 0, e: sum.events || 0 }));
}