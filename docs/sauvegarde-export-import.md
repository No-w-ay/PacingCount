# Sauvegarde, export et import — note de chantier

> Cette note couvre : **A. l'export** (JSON, CSV, partage), **B. le rappel de sauvegarde**, **C. l'import**. Le détail des règles d'import et ses scénarios de test sont dans `docs/tests-import-export.md` ; les règles de correspondance des types, dans `docs/notes-events.md` § 4.2.
>
> Source de vérité : le code (`js/import-export.js`, section 19b ; `index.html` : groupe « Rappel de sauvegarde » des Réglages, modal `#backupReminderModal`, garde `isUiBusyForUpdatePrompt()`, fin de `showStartupToasts()` et écouteur `visibilitychange` ; clés `titleBackupReminder` et `backupReminder*` de `js/translations.js`). État : **0.9.31-beta.3** (codé, harnais Node de 69 vérifications ; **à tester sur appareil**).

## A. Export

### A.1 Chemins d'export
- **Exporter (.json)** : `exportJSON()`, un téléchargement (`pacing_export_AAAA-MM-JJ.json`). Appelé par le bouton de l'Historique, le modal du rappel, les toasts de stockage, l'export avant mise à jour, l'installation (palier C) et le bouton de sécurité de l'import. Il enregistre `lastExportJSONAt` (`recordJSONExport()`) et envoie l'événement GoatCounter `export-json`.
- **Export CSV partiel** : `exportCSV()` (périodes seulement ; voir le texte des Réglages).
- **Partager** (modal du rappel seulement) : `shareJSON()`, la feuille de partage du système (`navigator.share`). Événements GoatCounter : `share-json` (abouti) et `share-json-failed` (échec ; en ligne seulement, compteurs d'usage anonymes).

### A.2 Partage : décisions (2026-12-18, 0.9.31-beta.3)
- **Chrome refuse `application/json` en Web Share** : `NotAllowedError` « Permission denied », constaté sur **Android Chrome et Windows Chrome**, alors que `navigator.canShare()` répond `true` (il ne voit pas ce refus). Le partage de la beta.2 échouait donc toujours et retombait, sans le dire, sur un téléchargement (fenêtre « Enregistrer sous » ou dossier Téléchargements). Aucune source officielle de la liste actuelle trouvée ; la spec W3C laisse la liste au navigateur.
- **Solution retenue : partager un fichier `text/plain` nommé `pacing_export_AAAA-MM-JJ.json.txt`** (contenu JSON inchangé). L'import l'accepte déjà : `importFile()` reconnaît le format par le contenu (premier caractère `{`) et le sélecteur accepte `text/plain`. Le destinataire (e-mail, cloud) reçoit un fichier « .txt » : limite connue, non expliquée dans l'interface.
- **Plus aucun repli silencieux** : `shareJSON()` renvoie `'done'`, `'cancelled'` ou `'failed'` et n'appelle jamais `exportJSON()`. Sur `'failed'`, le modal reste ouvert avec un message (`backupReminderShareFailed`, invitant à utiliser « Exporter (.json) »). Le bouton Partager **reste visible** (décision : le message suffit) ; rien n'est enregistré comme « dernier export ».
- `canShareJSONFile()` teste le type réellement partagé, mais reste **indicatif** : ne jamais s'y fier seul.
- **iOS : non testé.** Les sources consultées ne donnent aucune liste de types pour Safari ; deux bugs WebKit connus : applications manquantes dans la feuille de partage pour certains types de fichier (iOS 17/18, bug 261498, ouvert), `canShare()` vrai mais `share()` rejeté (iOS 15, résolu). `text/plain` est un type courant, donc a priori bien traité. À vérifier à l'occasion (ne bloque pas la release).

### A.3 Pièges
- Tout chemin d'export JSON passe par `recordJSONExport()`, sinon le rappel se trompe sur la date du dernier export.
- `navigator.share` exige un geste de l'utilisateur ; rien d'asynchrone avant l'appel (le fichier est fabriqué de façon synchrone). Un second clic pendant un partage est ignoré (`_jsonShareBusy`).
- **Un test de partage avec un `navigator.share` simulé qui réussit ne prouve rien** : le harnais simule désormais le refus de Chrome pour tout type hors liste (`text/*`, image, audio, vidéo, PDF). Seul un vrai tap sur appareil valide le partage.

## B. Rappel de sauvegarde

### B.1 Décisions (2026-12-17)
- Le rappel **propose** d'exporter : l'application ne sauvegarde jamais toute seule (`legal.txt`, point 3). Les textes ne parlent donc pas de sauvegarde « automatique ».
- **Réglages** : ligne « Rappeler après X jours » (texte raccourci en beta.3 : le titre dit déjà « Rappel de sauvegarde ») + interrupteur ON/OFF à pastille coulissante (classe `.switch` de `style.css`, même aspect que celui des alertes), à droite du titre sur une seule ligne. `settings.backupReminderEnabled` (booléen, **activé par défaut**) et `settings.backupReminderDays` (entier ≥ 1, **7 par défaut**, pas de maximum). Un champ vide, nul ou illisible revient à la valeur précédente. Pas de « 0 = jamais » : l'interrupteur est plus clair. Ces réglages sont propres à l'appareil (ni exportés ni importés).
- **Une seule date** : `lastExportJSONAt`, l'instant du dernier export JSON réussi, quel que soit le chemin (bouton de l'Historique, export avant mise à jour, Exporter ou Partager du modal). Le téléchargement compte quand il est déclenché (le navigateur ne dit pas si le fichier est gardé) ; le partage compte quand la feuille de partage aboutit, pas quand elle est annulée.
- **Délai** : jours calendaires (`calendarDaysBetween()`, `Math.round` pour absorber les jours de 23 h / 25 h). Point de départ : le dernier export, sinon la plus ancienne donnée (période, période active, ou date d'une note / d'un événement journalier). **Aucun test sur le nombre de périodes** ; seule une app totalement vide ne déclenche rien.
- **Modal** (pas de toast) : texte court, deux boutons (**Exporter (.json)**, orange comme les autres boutons d'export : fichier sur l'appareil ; **Partager (.json.txt)**, bleu : feuille de partage du système, donc copie hors de l'appareil ; le libellé annonce le suffixe du fichier), une ligne qui explique la différence, puis « Plus tard » et le lien discret « Ne plus me rappeler » (coupe l'interrupteur et affiche une confirmation). **Sans partage possible** (`canShareJSONFile()` faux : Firefox, certains navigateurs), le bouton Partager n'apparaît pas et l'explication s'adapte. Annuler la feuille de partage laisse le modal ouvert ; un échec aussi (avec un message, voir A.2).
- **Cadence** : au plus **un affichage par jour calendaire** (`backupReminderShownAt`), marqué **seulement quand le modal est réellement affiché**. Empêché (autre fenêtre, pseudo-veille…), il reste dû et revient au prochain retour au premier plan. « Plus tard » = demain.
- **Déclencheurs** : fin de la séquence de démarrage (après `checkMessages()`, donc après splash, toasts et message JSON) et chaque retour visible. `scheduleBackupReminder()` ne fait qu'une comparaison et arme au plus un minuteur de 5 s (même principe que le contrôle automatique de mise à jour, `docs/demarrage.md` § 8.1) ; au moment d'afficher, `isUiBusyForUpdatePrompt()` refuse de passer par-dessus une autre fenêtre.
- **GoatCounter** : événements distincts, `export-json` (téléchargement), `share-json` (partage abouti) et `share-json-failed` (échec) ; en ligne seulement, comme les autres exports. On peut additionner deux compteurs plus tard, pas séparer un compteur fusionné. Le texte de `legal.txt` (point 4, comptages d'usage anonymisés) reste vrai.
- **Version** : `0.9.31-beta.2` (rappel + partage) ; `0.9.31-beta.3` (partage corrigé en `.json.txt`, interrupteur à pastille, bouton Exporter orange, ligne de réglage raccourcie).

### B.2 Pistes écartées
- Un toast : sur petit écran il couvre déjà une partie de l'écran, et il disparaît trop vite pour une personne en fatigue cognitive.
- Deux dates (une par canal) : une personne qui exporte à la main chaque semaine recevrait quand même des rappels.
- Un déclencheur à l'ouverture de l'Historique : presque redondant avec le retour au premier plan, et ceux qui ont le plus besoin du rappel n'ouvrent jamais l'Historique.
- Démarrage à froid seulement : les apps gardées en mémoire des semaines ne l'auraient jamais vu.
- Un indicateur passif « Dernier export : il y a N jours » : refusé pour ne pas surcharger l'interface.
- « Reporter de X jours » après un refus : remplacé par « Plus tard = demain », avec la sortie « Ne plus me rappeler ».

### B.3 Pièges
- **`isUiBusyForUpdatePrompt()`** : tout nouveau modal ou overlay doit y être listé (le modal `backupReminderModal` l'est). Sinon un message de mise à jour ou le rappel s'affichera par-dessus.
- **Utilisateurs existants** : le rappel est activé par défaut pour tous. Quelqu'un qui n'a jamais exporté et dont la plus ancienne donnée a 7 jours ou plus verra le modal au premier retour au premier plan après la mise à jour. À mentionner dans le texte du message de mise à jour de la release.
- **Premier lancement après une mise à jour** : le modal arrive ~7 s après le démarrage ; si le toast « mise à jour installée » est encore affiché, les deux se superposent. Constaté, jugé acceptable (2026-12-18) : laissé tel quel.
- Si le message JSON tarde à arriver (réseau lent), le rappel (5 s après la fin de `checkMessages()`) passe après lui ; la garde évite l'empilement dans le cas courant.
- Les écritures de `lastExportJSONAt` / `backupReminderShownAt` sont silencieuses en cas d'échec (stockage plein : le toast de stockage plein s'en charge déjà) ; le rappel reviendra alors plus souvent, sans gravité.

### B.4 Tests
- **Harnais Node** (vraies fonctions de `js/import-export.js`, doublures du navigateur, `TZ=Europe/Brussels`) : 69 vérifications — changements d'heure (mars, octobre, minuit, jours de 23 h et 25 h), règle « dû » (jamais exporté, app vide, période active seule, note seule, X invalide, même jour, hier), affichage (occupé, page masquée, un jour / plusieurs, partage indisponible), partage (simulateur de Chrome qui refuse `application/json` ; fichier `.json.txt` partagé et contenu JSON ; échec sans repli ni date ; annulé ; double clic ; message du modal), export classique (date, événement, nom de fichier), réglages (validation de X, interrupteur), minuteur. Le harnais n'est pas dans le dépôt. Les 70 scénarios d'import / export (`docs/tests-import-export.md` § 6) n'ont **pas** été rejoués : seule une ligne existante de `import-export.js` a changé (le nom du fichier JSON).
- **Sur appareil (Android Chrome, puis Windows)** : (1) Réglages : ligne affichée (ON, 7), changer X, OFF grise le champ, FR / EN / NL. (2) Forcer le rappel dans la console (mode développeur) : `localStorage.setItem('lastExportJSONAt', String(Date.now() - 8 * 86400000)); localStorage.removeItem('backupReminderShownAt'); scheduleBackupReminder();` puis attendre ~5 s. (3) **Exporter** : téléchargement, le modal se ferme, le rappel ne revient plus ce jour-là. (4) **Partager** (vrai tap) : feuille de partage, choisir une appli : le modal se ferme et le fichier reçu s'appelle `….json.txt` ; annuler : il reste ouvert ; si le partage échoue : message orange, modal ouvert, aucun téléchargement. Réimporter ce `.json.txt` via Importer. Windows : vérifier ce que montre la feuille de partage. (5) **Plus tard**, puis `localStorage.setItem('backupReminderShownAt', String(Date.now() - 86400000)); scheduleBackupReminder();` : il revient. (6) **Ne plus me rappeler** : confirmation, interrupteur OFF dans les Réglages. (7) Ouvrir une fenêtre (édition d'une période), forcer le rappel : il ne s'affiche pas et rien n'est marqué ; fermer la fenêtre, quitter l'app puis revenir : il s'affiche. (8) Démarrage à froid avec le rappel dû et sans message JSON : le modal apparaît après la séquence. (9) Non-régression : export depuis l'Historique, export avant mise à jour, import JSON de restauration.

### B.5 Idées non réalisées
- Ne pas afficher si l'utilisateur a touché l'écran pendant les 5 s qui suivent le retour au premier plan (à voir à l'usage : le retour au premier plan est aussi le moment d'enregistrer un changement d'activité).
- Proposer aussi le partage depuis le bouton Exporter de l'Historique (à ne faire qu'après validation du partage `.json.txt` sur appareil).
- Expliquer dans le modal que le fichier partagé se termine par « .txt ».
- Masquer durablement Partager après un échec (écarté : le message suffit).
- Déclencheur à l'ouverture de l'Historique, si le modal au réveil s'avère gênant.
- Réglage de la cadence après refus (par exemple plus espacée après plusieurs « Plus tard »).

## C. Import
- Détaillé dans `docs/tests-import-export.md` (70 scénarios) et `docs/notes-events.md` § 4.2. Point utile ici : `importFile()` aiguille vers JSON ou CSV **par le contenu**, pas par l'extension, donc un fichier `.json.txt` (partage) s'importe normalement.
- Le rappel de sauvegarde n'est ni exporté ni importé (réglages propres à l'appareil).
