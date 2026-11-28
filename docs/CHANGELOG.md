# Historique des versions

Cet historique présente une sélection des principales versions publiées sur `main`, de la plus récente à la plus ancienne. Elles ont pu être publiées lors d’une fusion depuis `dev` ou par un autre processus de mise à jour. Les versions intermédiaires ne sont pas toutes détaillées; les dates indiquées correspondent à leur publication sur `main`.

Les descriptions s’appuient sur les messages de mise à jour de `messages.json`, les pull requests et les commits associés, ainsi que sur l’examen des changements de code lorsque ces sources ne suffisent pas à caractériser les nouveautés.

## 0.9.29

### 0.9.29-beta.42 — 26 octobre 2026

- Ajout des notes et événements journaliers dans l'onglet Mesure.
- Ajout de l'export et de l'import au format JSON pour sauvegarder ou restaurer les données.
- Corrections de bogues et améliorations mineures.
- Source : [PR #29](https://github.com/No-w-ay/PacingCount/pull/29).

## 0.9.28

### 0.9.28-beta.54 — 15 septembre 2026

- Correction de problèmes de calcul ou d'affichage des périodes, notamment au changement de jour autour de minuit.
- Source : [PR #28](https://github.com/No-w-ay/PacingCount/pull/28).

### 0.9.28-beta.48 — 4 septembre 2026

- Ajout d'un graphe d'évolution à long terme dans l'onglet Résultats.
- Source : [PR #27](https://github.com/No-w-ay/PacingCount/pull/27).

### 0.9.28-beta.13 — 22 août 2026

- Poursuite de l'évolution de la vue Résultats, avec navigation temporelle et personnalisation des détails chiffrés.
- Le message JSON ne distingue pas de nouveauté supplémentaire pour cette bêta.
- Source : [PR #26](https://github.com/No-w-ay/PacingCount/pull/26).

### 0.9.28-beta.9 — 19 août 2026

- Ajout de la navigation temporelle dans Résultats et d'une vue personnalisable des détails chiffrés.
- Source : [PR #25](https://github.com/No-w-ay/PacingCount/pull/25).

## 0.9.27

### 0.9.27-beta.18 — 17 août 2026

- Ajout d'une aide à l'installation dans l'application, notamment pour les navigateurs intégrés aux applications tierces.
- Source : [PR #24](https://github.com/No-w-ay/PacingCount/pull/24).

## 0.9.26

### 0.9.26-beta.19 — 2 août 2026

- Amélioration de la prise en charge des alertes sur iOS.
- La demande d'autorisation des notifications intervient lors de l'enregistrement d'une alerte.
- Source : [PR #23](https://github.com/No-w-ay/PacingCount/pull/23).

### 0.9.26-beta.15 — 24 juillet 2026

- Ajout des traductions anglaise et néerlandaise.
- Source : [PR #22](https://github.com/No-w-ay/PacingCount/pull/22).

## 0.9.25

### 0.9.25-beta.30 — 15 juillet 2026

- Correction de l'historique qui pouvait rester sur la veille après la reprise de l'application.
- Lorsqu'un nouveau jour est détecté, l'historique revient à aujourd'hui.
- Source : [PR #20](https://github.com/No-w-ay/PacingCount/pull/20).

### 0.9.25-beta.27 — 29 juin 2026

- Mémorisation des réglages de la légende du graphe et du panneau inférieur de l'historique.
- Ajustements visuels de l'historique et actualisation des icônes.
- Les alertes de stockage avaient été introduites dans la version publiée juste avant, `0.9.25-beta.25` : un toast prévient lorsque le stockage local approche 90 % de la limite estimée; un autre signale l'échec d'une sauvegarde lorsque le stockage est plein. Ces alertes proposent l'export des données au format CSV.
- Source : [PR #19](https://github.com/No-w-ay/PacingCount/pull/19). Alertes de stockage : [PR #16](https://github.com/No-w-ay/PacingCount/pull/16).

## 0.9.24

### 0.9.24-beta.22 — 23 juin 2026

- Passage de trois à six types de périodes, avec des profils prédéfinis et un profil personnalisable.
- Refonte de l'import pour faire correspondre les types de périodes des données importées à ceux de l'application.
- Corrections de bogues et améliorations mineures.
- Source : [PR #15](https://github.com/No-w-ay/PacingCount/pull/15).

## 0.9.23

### 0.9.23-beta.25 — 21 mai 2026

- Amélioration du rendu des graphiques hebdomadaires.
- Les messages de mise à jour disponibles signalent également des corrections et améliorations mineures.
- Source : [PR #13](https://github.com/No-w-ay/PacingCount/pull/13).

### 0.9.23-beta.19 — 20 mai 2026

- Corrections de bogues et améliorations de stabilité; le message JSON ne précise pas davantage les changements.
- Source : [PR #12](https://github.com/No-w-ay/PacingCount/pull/12).

### 0.9.23-beta.14 — 18 mai 2026

- Corrections de bogues et améliorations mineures.
- Ajout d'un message d'information annonçant la fin prochaine de la prise en charge des anciennes versions.
- Source : [PR #9](https://github.com/No-w-ay/PacingCount/pull/9).

## 0.9.22

### 0.9.22-beta.40 — 9 mai 2026

- Arrondissement des durées de l'historique à la minute la plus proche.
- Ajout de consignes et d'une confirmation pour les alertes de périodes, encore signalées comme en développement.
- Ajout d'outils de diagnostic réservés au mode développeur.
- Source : [PR #7](https://github.com/No-w-ay/PacingCount/pull/7).

## 0.9.21

### 0.9.21-beta.33 — 24 avril 2026

- Refonte de la vérification et de l'application des mises à jour : affichage de la version et possibilité d'exporter les données CSV avant la mise à jour.
- Amélioration de l'import et de l'export CSV, notamment pour faciliter l'ouverture des fichiers dans les tableurs.
- Ajout d'un message de confirmation après la mise à jour et de traductions pour les alertes.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/758db68).

## 0.9.20

### 0.920 Beta e3 — 15 avril 2026

- Migration des anciennes données locales vers la nouvelle structure `types` / `typeId`.
- Évolution des alertes de périodes : réglage du seuil, de l'intervalle et du nombre de notifications, avec gestion du mode pseudo-veille.
- Les alertes sont encore présentées dans l'application comme une fonctionnalité en développement.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/0dc9839).