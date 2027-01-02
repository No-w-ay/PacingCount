# Maintenance de la landing page (branche `home`)

Note interne de travail (le dépôt est public : rien de personnel ici). La branche `home` ne contient que le site de présentation ; l'application est sur `dev` / `main`.

## Rôle et principes
- Outil de **communication et de promotion**, pas un document juridique : il n'a pas besoin d'être aussi précis que `legal.txt`, mais ne doit contenir ni incohérence importante avec lui, ni promesse plus forte que ce que fait l'application.
- Pas de numéro de version à incrémenter sur cette branche.

## Chantier en cours
Site multilingue, blog et mode d'emploi : voir `chantier-blog-et-langues.md` (décisions, passes, checklist de publication). La section « Structure » ci-dessous décrit l'état après la passe 1.

## Structure
- Trois pages d'accueil, une par langue : `index.html` (français, `/`), `en/index.html` (`/en/`), `nl/index.html` (`/nl/`), et trois pages de mode d'emploi : `guide/index.html` (français complet), `en/guide/index.html` et `nl/guide/index.html` (pages d'attente temporaires tant que les traductions ne sont pas prêtes : ne pas publier sans elles). Chaque page est entièrement dans sa langue (`lang`, textes, métadonnées, images). Styles : `site.css` (commun : variables, en-tête et onglets, boutons, pied de page, bannière), `landing.css` (accueil) et `guide.css` (mode d'emploi). Script : `site.js` (sélecteur de langue, bannière). Chemins **absolus** (`/site.css`, `/ScreenshotEN.png`…). Images et captures à la racine. `_headers`, `sitemap.xml` (trois URL d'accueil avec `hreflang` ; le mode d'emploi s'y ajoutera avec ses traductions), fichiers de vérification des moteurs de recherche.
- **Tout le dépôt est publié** (confirmé le 2026-12-15 : `docs/` est accessible en ligne) : ni brouillon ni donnée personnelle dans la branche.
- **Toute nouvelle phrase doit exister dans les trois pages** (même place, même structure). L'en-tête et le pied de page sont délimités par `SITE:HEADER:BEGIN/END` et `SITE:FOOTER:BEGIN/END` pour être remplacés en masse.
- **Langue** : le sélecteur mène à la page équivalente (jamais de changement sur place). Pas de redirection automatique. Une bannière non bloquante propose la première langue préférée du navigateur que le site gère (à défaut l'anglais) si elle diffère de celle de la page, sans choix explicite ni refus mémorisé. Textes de la bannière : dans `site.js`.
- **Mode d'emploi** : les identifiants de sections (`about`, `install`, `track`, `period-types`, `results`, `daily-notes`, `alerts`, `backup-restore`, `faq`, `community` et les sous-sections `fix-mistakes`, `profiles`, `custom-details`, `long-term-graph`) sont un contrat avec l'application : ne jamais les renommer ni les retirer, identiques dans les trois langues. La ligne « version de l'application décrite » et la date (en bas du guide) se mettent à jour à la main. Les pages HTML du guide sont la référence du texte. Année du droit d'auteur du pied de page (« 2026–2027 ») : à mettre à jour chaque année, dans les six pages.
- **SEO** : un jeu de balises par page (`title`, description, `canonical` vers elle-même, Open Graph, Twitter, JSON-LD à un seul `inLanguage`). `hreflang` et `x-default` (vers `/en/`) uniquement dans `sitemap.xml`. Si une page est ajoutée, l'ajouter au sitemap.
- Mesure : GoatCounter (visites et clics, sans cookie), mentionné en pied de page. Tout nouveau service tiers impose de mettre à jour cette mention (et `legal.txt` côté application si nécessaire). Événements de chaque page (`<L>` = `FR`, `EN`, `NL`) : `HOMEPAGE-load-<L>` (chargement), `HOMEPAGE-app-btn1-<L>` et `HOMEPAGE-app-btn2-<L>` (boutons « Lancer l'application », haut et milieu de page), `HOMEPAGE-Facebook-btn1-<L>` (lien sous le premier bouton) et `HOMEPAGE-Facebook-btn2-<L>` (bouton de la section communauté). Anciens noms sans langue (`HOMEPAGE-load`, `HOMEPAGE-top-app-click`, `HOMEPAGE-top-facebook-click`, `HOMEPAGE-launch-app-click`, `HOMEPAGE-facebook-group-click`) : historique « toutes langues », arrêtés à la date de bascule. **Date de bascule : à noter ici à la publication de la passe 1** (jj/mm/aaaa).

## Cohérence avec l'application
- « Outil informatif, pas un dispositif médical » : toujours présent en pied de page.
- Résumé vie privée : « vos données **saisies** restent sur votre téléphone » ; le détail est dans `legal.txt`.
- Pied de page : liens **bruts** vers `legal.txt` et `LICENSE` sur la branche `main` (`raw.githubusercontent.com/No-w-ay/PacingCount/main/…`). Ils donnent une erreur 404 tant que ces fichiers ne sont pas sur `main` : **publier l'application avant la landing page**. Contrôler les accents une fois en ligne.
- « Recommandé par les associations de patients » repose sur un accord écrit : ne pas changer le verbe ni les noms sans accord. Mise en page (décision du 2026-12-31, appliquée à la passe 1) : une association par ligne, sans tiret ; noms non traduits dans les trois langues.
- `Temoignages.txt` : liste de témoignages consentis pour la communication sur l'application. N'y ajouter que des témoignages avec accord, sans donnée sensible.

## Piège : `cf-worker/` sur cette branche
Sur `home`, un dossier local `cf-worker/` peut apparaître comme non suivi (il est laissé par Wrangler ; son `.gitignore` n'existe que sur `dev`). `cf-worker/.wrangler/cache/wrangler-account.json` contient l'identifiant du compte Cloudflare : **ne jamais le commiter**. Masquage local sans toucher au dépôt : ajouter `.wrangler/` et `wrangler-account.json` dans `.git/info/exclude` (fichier non partagé) ; vérifier avec `git check-ignore -v cf-worker/.wrangler/cache/wrangler-account.json`.
