# Historique des versions

Cet historique recense les versions distinctes publiées sur `main` lors d'une fusion depuis `dev`, de la plus récente à la plus ancienne. Les dates sont celles de fusion des pull requests. Les versions intermédiaires présentes uniquement dans l'historique de `dev`, ainsi que les fusions sans changement de version de l'application, ne sont pas listées.

Les descriptions proviennent en priorité des messages de mise à jour de `messages.json`. Quand ceux-ci sont génériques ou absents, le titre et les changements de la pull request servent de complément.

## 0.9.29

### 0.9.29-beta.42 — 26 octobre 2026

- Ajout des notes et événements journaliers dans l'onglet Mesure.
- Ajout de l'export et de l'import au format JSON.
- Corrections de bogues et améliorations mineures.
- Source : [PR #29](https://github.com/No-w-ay/PacingCount/pull/29).

## 0.9.28

### 0.9.28-beta.54 — 15 septembre 2026

- Corrections de bogues et améliorations mineures.
- Source : [PR #28](https://github.com/No-w-ay/PacingCount/pull/28).

### 0.9.28-beta.48 — 4 septembre 2026

- Ajout du graphe d'évolution à long terme dans l'onglet Résultats.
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
- La demande d'autorisation des notifications est déclenchée lors de l'enregistrement d'une alerte.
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
- Source : [PR #19](https://github.com/No-w-ay/PacingCount/pull/19).

## 0.9.24

### 0.9.24-beta.22 — 23 juin 2026

- Passage de trois à six types de périodes.
- Ajout de profils prédéfinis et d'un profil personnalisable.
- Refonte de l'import avec correspondance des types de périodes.
- Corrections de bogues et améliorations mineures.
- Source : [PR #15](https://github.com/No-w-ay/PacingCount/pull/15).

## 0.9.23

### 0.9.23-beta.25 — 21 mai 2026

- Amélioration du rendu des graphiques hebdomadaires.
- Les messages de mise à jour disponibles décrivent aussi des corrections et améliorations mineures.
- Source : [PR #13](https://github.com/No-w-ay/PacingCount/pull/13).

### 0.9.23-beta.19 — 20 mai 2026

- Corrections de bogues et améliorations mineures; le message JSON ne précise pas davantage les changements.
- Source : [PR #12](https://github.com/No-w-ay/PacingCount/pull/12).

### 0.9.23-beta.14 — 18 mai 2026

- Corrections de bogues et améliorations mineures.
- Ajout d'un message d'information sur la fin prochaine de la prise en charge des anciennes versions.
- Source : [PR #9](https://github.com/No-w-ay/PacingCount/pull/9).

## 0.9.22

### 0.9.22-beta.40 — 9 mai 2026

- L’historique arrondit les durées à la minute la plus proche.
- Ajout de consignes et d’une confirmation autour des alertes de périodes, encore signalées comme en développement.
- Outils de diagnostic réservés au mode développeur.
- Source : [PR #7](https://github.com/No-w-ay/PacingCount/pull/7).

## 0.9.21

### 0.9.21-beta.33 — 24 avril 2026

- Refonte de la vérification et de l’application des mises à jour : affichage de la version et possibilité d’exporter les données CSV avant la mise à jour.
- Améliorations de l’import et de l’export CSV, notamment pour l’ouverture dans les tableurs.
- Ajout d’un message de confirmation après mise à jour et de traductions pour les alertes.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/758db68).

## 0.9.20

### 0.920 Beta e3 — 15 avril 2026

- Migration des anciennes données locales vers la structure `types` / `typeId`.
- Travail sur les alertes de périodes : réglages du seuil, de l’intervalle et du nombre de notifications, avec gestion du mode pseudo-veille.
- Les alertes sont encore présentées dans l’application comme une fonctionnalité en développement.
- Source : [commit de la version](https://github.com/No-w-ay/PacingCount/commit/0dc9839).