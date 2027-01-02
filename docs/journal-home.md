# Journal des versions du site (branche `home`)

Historique des états **publiés** du site de présentation. Le dépôt est public : rien de personnel ici. Les versions de l'application (`APP_VERSION`) sont un autre sujet et n'ont aucun rapport avec ce journal.

## Règle de numérotation
- Une version = une **étiquette Git annotée** `home-X.Y`, posée sur le commit publié (le commit où le push met le site en ligne). Le préfixe `home-` la distingue des versions de l'application, dans le même dépôt. Pas de version sur chaque commit.
- **Majeur (X)** : changement de structure du site. **Mineur (Y)** : relectures, corrections, traductions, nouveaux articles ou sections.
- L'entrée du journal est écrite dans le dernier commit avant le push, avec la **date de publication**. Si le push glisse, corriger la date avant de poser l'étiquette.
- Poser l'étiquette (depuis le dépôt local, PowerShell), puis la pousser : un push de branche ne pousse pas les étiquettes.
  ```
  git tag -a home-X.Y <commit> -m "Description courte"
  git push origin home-X.Y
  git tag -n            (liste des étiquettes avec leur message)
  ```
- Revenir en arrière : un commit d'annulation (`git revert`), puis un push ; ne pas réécrire l'historique de `home`.

Versions prévues : 1.0 page unique, 2.0 trois langues et mode d'emploi, 2.x relectures et corrections, 3.0 blog.

## Versions (la plus récente en haut)

### 2.0 : site en trois langues et mode d'emploi (à publier : date à compléter au push)
- Accueil en trois pages, une par langue : `/` (français), `/en/`, `/nl/`. Sélecteur de langue vers la page équivalente, bannière de suggestion de langue (première langue du navigateur que le site propose), pas de redirection.
- Barre d'onglets Accueil / Mode d'emploi. Mode d'emploi complet en français (`/guide/`, 10 sections, ancres stables) ; pages d'attente `/en/guide/` et `/nl/guide/` (à remplacer par les traductions, éventuellement avant cette publication).
- Balises SEO propres à chaque langue, `sitemap.xml` avec `hreflang` pour les accueils, guides avec `lastmod`.
- Événements GoatCounter suffixés par langue (`HOMEPAGE-…-FR/EN/NL`, `GUIDE-load-<L>`) ; les anciens noms sans langue s'arrêtent à la date de bascule. **Date de bascule : à compléter au push (jj/mm/aaaa).**
- Outil `docs/outils/sync-entete-pied.js` et documentation.

### 1.0 : page d'accueil unique (publiée jusqu'à la version 2.0)
- Une seule page `index.html` contenant les textes français, anglais et néerlandais (attributs `data-fr`, `data-en`, `data-nl`) ; langue choisie par script et mémorisée dans le navigateur ; événements GoatCounter sans langue.
- Dernière modification du site : 2026-12-04 (pied de page légal, commit `70fdc62`). Étiquette posée après coup sur le commit `4eec117` (2026-12-31), qui ne diffère de ce site que par les notes de chantier dans `docs/`.
- Étiquette rétroactive :
  ```
  git tag -a home-1.0 4eec117 -m "Site à page unique (dernier état avant la version trilingue)"
  git push origin home-1.0
  ```
