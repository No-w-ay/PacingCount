# Maintenance de la landing page (branche `home`)

Note interne de travail (le dépôt est public : rien de personnel ici). La branche `home` ne contient que le site de présentation ; l'application est sur `dev` / `main`.

## Rôle et principes
- Outil de **communication et de promotion**, pas un document juridique : il n'a pas besoin d'être aussi précis que `legal.txt`, mais ne doit contenir ni incohérence importante avec lui, ni promesse plus forte que ce que fait l'application.
- Pas de numéro de version à incrémenter sur cette branche.

## Chantier en cours
Site multilingue, blog et mode d'emploi : voir `chantier-blog-et-langues.md` (décisions, passes, checklist de publication). La section « Structure » ci-dessous décrit l'état actuel ; elle sera mise à jour à la passe 1.

## Structure
- `index.html` autonome (HTML + CSS + JS en ligne). Images et captures dans le même dossier. `_headers`, `sitemap.xml`, fichiers de vérification des moteurs de recherche.
- **Tout le dépôt est publié** (confirmé le 2026-12-15 : `docs/` est accessible en ligne) : ni brouillon ni donnée personnelle dans la branche.
- **Trois langues** : chaque texte existe en `data-fr`, `data-en` et `data-nl` ; la visibilité dépend de l'attribut `lang` de `<html>` (choix mémorisé dans `localStorage`, sinon langue du navigateur). Toute nouvelle phrase doit exister dans les trois langues.
- Mesure : GoatCounter (visites et clics, sans cookie), mentionné en pied de page. Tout nouveau service tiers impose de mettre à jour cette mention (et `legal.txt` côté application si nécessaire). Événements actuels : `HOMEPAGE-load`, `HOMEPAGE-top-app-click`, `HOMEPAGE-top-facebook-click`, `HOMEPAGE-launch-app-click`, `HOMEPAGE-facebook-group-click`. À la passe 1 ils sont remplacés par des noms suffixés par langue (`HOMEPAGE-load-fr`, `HOMEPAGE-app-click-1-en`…) : table de correspondance dans `chantier-blog-et-langues.md`. Date de bascule : à noter ici à la publication de la passe 1 (les anciens noms s'arrêtent ce jour-là et restent l'historique « toutes langues »).

## Cohérence avec l'application
- « Outil informatif, pas un dispositif médical » : toujours présent en pied de page.
- Résumé vie privée : « vos données **saisies** restent sur votre téléphone » ; le détail est dans `legal.txt`.
- Pied de page : liens **bruts** vers `legal.txt` et `LICENSE` sur la branche `main` (`raw.githubusercontent.com/No-w-ay/PacingCount/main/…`). Ils donnent une erreur 404 tant que ces fichiers ne sont pas sur `main` : **publier l'application avant la landing page**. Contrôler les accents une fois en ligne.
- « Recommandé par les associations de patients » repose sur un accord écrit : ne pas changer le verbe ni les noms sans accord. Mise en page (décision du 2026-12-31, appliquée à la passe 1) : une association par ligne, sans tiret ; noms non traduits dans les trois langues.
- `Temoignages.txt` : liste de témoignages consentis pour la communication sur l'application. N'y ajouter que des témoignages avec accord, sans donnée sensible.

## Piège : `cf-worker/` sur cette branche
Sur `home`, un dossier local `cf-worker/` peut apparaître comme non suivi (il est laissé par Wrangler ; son `.gitignore` n'existe que sur `dev`). `cf-worker/.wrangler/cache/wrangler-account.json` contient l'identifiant du compte Cloudflare : **ne jamais le commiter**. Masquage local sans toucher au dépôt : ajouter `.wrangler/` et `wrangler-account.json` dans `.git/info/exclude` (fichier non partagé) ; vérifier avec `git check-ignore -v cf-worker/.wrangler/cache/wrangler-account.json`.
