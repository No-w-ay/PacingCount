# PacingCount : tests iPhone / iPad (minimum à faire à la main)

> Fiche à envoyer telle quelle à un testeur. Elle remplace l'ancienne section « Test iOS » de `docs/tests-alertes.md`. Contexte : le partage de fichiers et les alertes n'ont **jamais été testés sur iOS** (ne bloque aucune release) ; le moteur de Safari n'est pas disponible pour des tests automatiques, et même s'il l'était, la feuille de partage, l'écran verrouillé et les notifications d'une app installée ne s'y simulent pas. Voir `docs/sauvegarde-export-import.md` § A.4 (partage) et `docs/alertes-serveur.md` (alertes).

Durée estimée : environ 20 à 25 minutes, dont des temps d'attente. Il est possible de s'arrêter entre deux blocs et de reprendre plus tard.

Utiliser des périodes d'essai, pas de données personnelles. Il faut un iPhone ou iPad sous **iOS 16.4 ou plus** (pour les alertes).

**Testeur / appareil :** ________  **Version iOS :** ________  **Version de l'app (Réglages → À propos) :** ________  **Date :** ________

## A. Installation

| # | À faire | Attendu | OK / KO / note |
|---|---|---|---|
| A1 | Ouvrir l'adresse de l'app dans **Safari**, toucher « Partager », puis « Sur l'écran d'accueil » (faire défiler le menu si besoin). | L'icône PacingCount apparaît. | |
| A2 | Ouvrir l'app **depuis l'icône**, démarrer une période dans « Mesure », attendre 1 min, arrêter. Fermer complètement l'app (glisser vers le haut) puis la rouvrir. | Plein écran sans barre Safari ; la période est toujours dans « Historique ». | |
| A3 | Mode avion, fermer l'app puis la rouvrir. Désactiver ensuite le mode avion. | L'app s'ouvre et affiche les données. | |

## B. Sauvegarde, partage, import (dans l'app installée)

| # | À faire | Attendu | OK / KO / note |
|---|---|---|---|
| B1 | « Historique » → « Sauvegarder ». | La fenêtre propose « Exporter (.json) » et « Partager (.json.txt) ». Noter si « Partager » manque. | |
| B2 | « Exporter (.json) ». | Le fichier peut être enregistré (Fichiers). **Important :** on peut revenir à l'app sans la fermer de force (pas d'écran bloqué). Noter ce qui s'affiche. | |
| B3 | « Sauvegarder » → « Partager (.json.txt) » → « Enregistrer dans Fichiers ». Recommencer vers Mail. | La feuille de partage s'ouvre ; le fichier `.json.txt` est joint ou enregistré. Noter les apps absentes ou le texte manquant. | |
| B4 | Ouvrir la feuille de partage puis l'annuler. | Retour à l'app, pas de message d'erreur. | |
| B5 | « Historique » → « Importer » → choisir le fichier de B3 (puis celui de B2). Choisir « Remplacer ». | Les deux fichiers sont sélectionnables et importés ; mêmes données. | |

Facultatif (2 min) : B1 et B2 dans **Safari** (sans l'icône).

## C. Alertes (dans l'app installée)

Préparation : « Réglages » → « Alertes de périodes » → « + Ajouter une alerte » : seuil **1 min**, intervalle **1 min**, **3 rappels**, un type de période. Vérifier que le son n'est pas coupé et que les modes Concentration / Ne pas déranger sont désactivés.

| # | À faire | Attendu | OK / KO / note |
|---|---|---|---|
| C1 | « Réglages » → « Mode des alertes » → « Réveil serveur autorisé (recommandé) ». Accepter les notifications. | La demande d'autorisation apparaît ; le cadre finit par « Fonctionnel » (noter le texte sinon). | |
| C2 | Démarrer la période, **fermer complètement l'app**, verrouiller l'écran, attendre 4 min. | 3 notifications (« Rappel 1/3 », 2/3, 3/3). Noter l'heure de chacune, son ou non, et si une notification « PacingCount » **sans texte** reste affichée. | |
| C3 | Rouvrir l'app. Arrêter la période. | Pas de doublon ; si un rappel a manqué, une notification « Rattrapage… » peut apparaître (la noter). | |
| C4 | Démarrer une période, fermer l'app, rouvrir, passer en **mode avion**, supprimer l'alerte, fermer l'app, désactiver le mode avion **avant** l'heure du rappel suivant, attendre 3 min. | Aucune notification visible qui reste (un bref éclair est possible, le noter). | |
| C5 | Recréer l'alerte, choisir le mode « Hors ligne », démarrer une période, **laisser l'app ouverte au premier plan** et ne rien toucher pendant 4 min. | L'écran s'assombrit mais ne se verrouille pas ; les 3 rappels arrivent. Noter si le téléphone se verrouille. | |
| C6 | Réglages iOS → Notifications → PacingCount : désactiver. Revenir dans l'app, « Réglages ». Puis réactiver et redémarrer l'app. | Le cadre signale le problème, puis revient à « Fonctionnel ». | |

Fin : supprimer l'alerte d'essai.

## À renvoyer

Ce document rempli, plus des captures d'écran pour chaque « KO ».

## Notes pour le développeur

- **C2 et C4** sont les plus importants : iOS est strict avec les pushs qui n'affichent rien et peut supprimer l'abonnement. Après C4, refaire C2 pour vérifier que les notifications arrivent encore.
- **C5** : le maintien de l'écran allumé (Wake Lock) en app installée n'aurait été corrigé que dans iOS 18.4 (mentionné dans le [signalement WebKit 303885](https://bugs.webkit.org/show_bug.cgi?id=303885), bug 254545, non vérifié). Sous une version plus ancienne, un échec de C5 est à attendre.
- **B2** : voir le [signalement WebKit 290847](https://bugs.webkit.org/show_bug.cgi?id=290847) (téléchargements en app installée). On ne sait pas s'il concerne notre export.
- **B3** : voir le [signalement WebKit 261498](https://bugs.webkit.org/show_bug.cgi?id=261498) (moins d'apps dans la feuille de partage depuis iOS 17).
