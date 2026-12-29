# Historique des versions

Cet historique présente une sélection des principales versions publiées sur `main`, de la plus récente à la plus ancienne. Chaque entrée résume ce qui a changé **depuis la version documentée précédente** : les versions intermédiaires ne sont pas détaillées. Les dates indiquées correspondent à la publication sur `main`.

## 0.9.31

### 0.9.31-beta.6 — 29 décembre 2026

- Ajout du rappel de sauvegarde : au plus une fois par jour, quand la dernière sauvegarde (export ou partage) date de 7 jours ou plus. Le délai se règle, et le rappel se désactive, dans Réglages.
- Le bouton « Exporter (.json) » de l'Historique devient « Sauvegarder » et ouvre une fenêtre qui résume le contenu du fichier (périodes, notes, événements) et propose « Exporter (.json) » (enregistrement sur l'appareil) ou « Partager (.json.txt) » (e-mail, cloud, messagerie…, une copie hors de l'appareil). Le message de partage est prérempli avec le nom du fichier, son contenu et la façon de le restaurer ; ce que l'application de destination en reprend (objet, corps) dépend d'elle.
- Le fichier partagé a l'extension `.json.txt`, car Chrome refuse de partager un fichier `.json`. « Importer » (Historique et Réglages) accepte les fichiers JSON, CSV et `.json.txt`.
- Les noms des fichiers d'export (JSON et CSV) utilisent maintenant la date locale (et non plus la date UTC).
- Couleurs des boutons harmonisées : mauve pour sauvegarder et exporter, violet pour partager, bleu pour les actions principales (« Mettre à jour » est maintenant un bouton plein).
- Nettoyages internes du code (commentaires, noms de clés), sans effet visible.
- Source : [PR #32](https://github.com/No-w-ay/PacingCount/pull/32).

## 0.9.30

### 0.9.30-beta.28 — 13 décembre 2026

- Refonte des alertes de périodes : une alerte peut porter sur plusieurs types de périodes. Quand plusieurs alertes ont été manquées, un seul rattrapage regroupé est affiché. Les titres de notifications sont plus courts (« Rappel 1/3 ») et toucher une notification ouvre l'application. Créer ou modifier une alerte sur une période déjà longue ne déclenche plus un rattrapage démesuré.
- Ajout du cadre « Mode des alertes » (Réglages) : « Hors ligne » (l'application doit rester au premier plan) ou « Réveil serveur autorisé » (recommandé), où un petit serveur réveille l'application pour que les alertes arrivent même application fermée. Le cadre indique si la configuration est fonctionnelle (notifications autorisées, installation sur iOS, serveur joignable).
- Ajout du cadre légal : conditions d'utilisation et politique de confidentialité (FR, EN, NL) et licence, consultables depuis À propos (Réglages).
- Contrôle automatique des mises à jour au retour au premier plan (au plus une fois par jour), pour les applications gardées en mémoire pendant des semaines. Rien n'est appliqué sans action de l'utilisateur.
- Graphe d'évolution : la durée affichée et l'échelle verticale choisies sont mémorisées. Dans l'Historique, les repères d'événements restent visibles même quand la légende est masquée.
- Source : [PR #30](https://github.com/No-w-ay/PacingCount/pull/30) et [PR #31](https://github.com/No-w-ay/PacingCount/pull/31).

## 0.9.29

### 0.9.29-beta.42 — 26 octobre 2026

- Ajout des notes et événements journaliers (icône 📝 de l'onglet Mesure) : une note par jour (80 caractères maximum) et des événements MPE et Jour OK. L'événement Malade existe aussi, mais il est masqué par défaut. Des repères colorés apparaissent dans l'Historique, les Résultats et le graphe journalier.
- Ajout de l'export et de l'import au format JSON (Historique). Le fichier contient les périodes, les notes, les événements, les types et le profil, mais pas les alertes ni les préférences d'affichage. L'import propose « Remplacer » (l'application devient le fichier) ou « Fusionner » (le fichier l'emporte en cas de désaccord), avec un aperçu en deux écrans avant validation. L'export et l'import CSV (périodes seules, dans les Réglages) restent disponibles.
- Correction d'un cas où l'écran pouvait rester maintenu actif inutilement (Wake Lock) alors qu'aucune alerte n'était programmée.
- Réorganisation interne du code en plusieurs fichiers (styles, traductions, modules), sans changement visible.
- Source : [PR #29](https://github.com/No-w-ay/PacingCount/pull/29).

## 0.9.28

### 0.9.28-beta.54 — 15 septembre 2026

- Correction de la période en cours lorsqu'elle passe minuit : elle est maintenant découpée de la même façon dans les graphiques, les totaux, les moyennes et le graphe d'évolution.
- Corrections d'affichage : durée arrondie à « 60 min » au lieu de « 1 h », fragment de durée nulle, message des jours incomplets et déclenchement du message du profil personnalisé.
- Source : [PR #28](https://github.com/No-w-ay/PacingCount/pull/28).

### 0.9.28-beta.48 — 4 septembre 2026

- Ajout d'un graphe d'évolution à long terme (icône 📈 de l'onglet Résultats), en plein écran paysage : temps passé par type de période, jour après jour, avec points quotidiens et moyennes mobiles sur 3, 5 ou 7 jours.
- Fenêtre de temps réglable, d'un mois à tout l'historique : pincement pour zoomer, glissement pour naviguer, choix des types affichés et courbe combinée « repos ».
- Source : [PR #27](https://github.com/No-w-ay/PacingCount/pull/27).

### 0.9.28-beta.13 — 22 août 2026

- Ajout, dans les détails chiffrés des Résultats, du choix des types qui composent la combinaison « repos » (points sous les totaux), avec son sous-total et sa moyenne mobile sur 3 jours.
- Détails chiffrés présentés comme dans l'Historique, et correction d'une infobulle qui dépassait de l'écran.
- Source : [PR #26](https://github.com/No-w-ay/PacingCount/pull/26).

### 0.9.28-beta.9 — 19 août 2026

- Ajout de la navigation temporelle dans l'onglet Résultats et du choix des types affichés dans les détails chiffrés.
- Source : [PR #25](https://github.com/No-w-ay/PacingCount/pull/25).

## 0.9.27

### 0.9.27-beta.18 — 17 août 2026

- Ajout d'une aide à l'installation : écran d'accueil avec la marche à suivre selon l'appareil, et carte dédiée dans les Réglages.
- Détection des navigateurs intégrés aux applications tierces (Facebook, Instagram…), où l'installation et l'export sont impossibles : explications, adresse propre à copier et export manuel de secours.
- Ordre d'affichage unifié des écrans de démarrage (installation, notifications, messages), avec priorité absolue à un éventuel message de mise à jour critique.
- Source : [PR #24](https://github.com/No-w-ay/PacingCount/pull/24).

## 0.9.26

### 0.9.26-beta.19 — 2 août 2026

- Amélioration de la prise en charge des alertes sur iOS : l'avertissement indique si l'application est installée sur l'écran d'accueil (iOS 16.4 ou plus) et l'état de l'autorisation des notifications.
- La demande d'autorisation des notifications intervient lors de l'enregistrement d'une alerte, comme l'exige iOS.
- Source : [PR #23](https://github.com/No-w-ay/PacingCount/pull/23).

### 0.9.26-beta.15 — 24 juillet 2026

- Traductions anglaise et néerlandaise complétées (l'avertissement de traduction partielle disparaît), y compris les axes des graphiques, les boutons de mesure et les messages de mise à jour.
- Détection automatique de la langue au premier lancement.
- Source : [PR #22](https://github.com/No-w-ay/PacingCount/pull/22).

## 0.9.25

### 0.9.25-beta.30 — 15 juillet 2026

- Correction de l'historique qui pouvait rester sur la veille après la reprise de l'application.
- Lorsqu'un nouveau jour est détecté, l'historique revient à aujourd'hui.
- Source : [PR #20](https://github.com/No-w-ay/PacingCount/pull/20).

### 0.9.25-beta.27 — 29 juin 2026

- Ajout de la navigation temporelle dans l'Historique (barre sous le graphe), avec une légende masquable et un pied de page rétractable qui regroupe navigation et légende. Les réglages de la légende et du panneau inférieur sont mémorisés.
- Ajout d'alertes de stockage : un toast prévient lorsque le stockage local approche 90 % de la limite estimée (5 Mo), un autre signale l'échec d'une sauvegarde lorsque le stockage est plein. Les deux proposent l'export CSV.
- Icônes actualisées et détection plus fiable des mises à jour.
- Source : [PR #16 à #19](https://github.com/No-w-ay/PacingCount/pull/19).

## 0.9.24

### 0.9.24-beta.22 — 23 juin 2026

- Passage de trois à six types de périodes au maximum, avec des profils prédéfinis et un profil personnalisable (descriptions dans une fenêtre dédiée).
- Refonte de l'import CSV : un tableau de correspondance associe les types du fichier à ceux de l'application.
- Légendes et graphes plus cohérents : tout ce qui est enregistré est affiché de la même façon dans l'Historique et les Résultats.
- Source : [PR #15](https://github.com/No-w-ay/PacingCount/pull/15).

## 0.9.23

### 0.9.23-beta.25 — 21 mai 2026

- Ajout du graphe « Moyennes par semaine » dans les Résultats : une barre par semaine, calculée sur les jours complets.
- Titre « Totaux journaliers » devenu « Totaux par jour », grille des graphiques plus contrastée, lien vers la communauté plus visible. L'astuce sur l'export est désactivée.
- Source : [PR #13](https://github.com/No-w-ay/PacingCount/pull/13) et [PR #14](https://github.com/No-w-ay/PacingCount/pull/14).

### 0.9.23-beta.19 — 20 mai 2026

- Ajout, dans les Réglages, d'une section « Communauté & feedback » (groupe Facebook des utilisateurs·trices et adresse de contact).
- Messages de mise à jour traduits en français, anglais et néerlandais. Les notifications d'alerte ne restent plus affichées jusqu'à ce qu'on les touche.
- Source : [PR #12](https://github.com/No-w-ay/PacingCount/pull/12) (avec les PR #10 et #11).

### 0.9.23-beta.14 — 18 mai 2026

- Ajout des messages affichés au démarrage, pilotés par le fichier `messages.json` : message de bienvenue, annonce de mise à jour (avec possibilité de bloquer une version critique) et astuces.
- Le message de mise à jour conseille d'exporter ses données en CSV avant de l'appliquer.
- Source : [PR #8](https://github.com/No-w-ay/PacingCount/pull/8) et [PR #9](https://github.com/No-w-ay/PacingCount/pull/9).

## 0.9.22

### 0.9.22-beta.40 — 9 mai 2026

- Ajout d'un mode développeur qui donne accès à une console de diagnostic.
- Vérification des mises à jour plus fiable (détection de la nouvelle version, bouton avec court délai).
- Durées de l'historique arrondies à la minute la plus proche.
- La confirmation de création manuelle d'une période affiche désormais le type concerné.
- L'avertissement sur les alertes (encore signalées comme en développement) mentionne l'installation requise sur iPhone (iOS 16.4 ou plus).
- Source : [PR #2 à #7](https://github.com/No-w-ay/PacingCount/pull/7).

## 0.9.21

### 0.9.21-beta.33 — 24 avril 2026

- Refonte de la vérification et de l'application des mises à jour : version affichée dans À propos, bouton « Vérifier mise à jour », export CSV possible avant la mise à jour, message de confirmation après la mise à jour, correction des mises à jour qui restaient bloquées.
- Amélioration de l'import et de l'export CSV, pour une meilleure compatibilité avec les tableurs.
- Ajout de statistiques d'utilisation anonymisées (GoatCounter), indiquées dans la politique de confidentialité.
- Traductions des alertes et avertissement « fonctionnalité en développement » sur les alertes.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/758db68).

## 0.9.20

### 0.920 Beta e3 — 15 avril 2026

- Première version de cet historique (nom interne : « 0.920 Beta e3 »).
- Réglages réorganisés en sections : langue, noms des boutons, alertes, À propos.
- Alertes de périodes : seuil, intervalle et nombre de rappels réglables, rattrapage des alertes manquées au retour au premier plan, notifications vibrantes, et mode pseudo-veille (écran assombri) pour garder l'application active.
- Migration automatique des anciennes données locales vers le format à types.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/0dc9839).
