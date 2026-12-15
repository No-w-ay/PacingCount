# Chantier : blog et structure multilingue (branche `home`)

Note de travail (le dépôt est public : rien de personnel ici). Elle fixe les décisions du 2026-12-15 pour ne pas rouvrir le débat, et le découpage en passes. Elle complète `maintenance-landing.md`.

## État
- 2026-12-15 : cadrage terminé, décisions ci-dessous validées. Aucun code écrit.
- Prochaine étape : passe A.

## Objectif
Ajouter à la landing deux onglets en haut à droite, juste avant le choix de langue : une icône d'accueil (la page actuelle) et « Blog » (espace d'articles, en nombre modeste, jamais des centaines). Sans article : un message « Pas encore d'articles ». Poser dès maintenant les URL définitives, pour qu'un futur site réellement multilingue ne déplace aucun article.

## Décisions validées
| Sujet | Décision |
|---|---|
| Architecture | Pages HTML séparées (une URL par page et par article), pas de bascule JS dans une même page |
| Liste des articles | Écrite à la main dans `blog/index.html` (pas d'`articles.json`) |
| Rédaction | HTML à partir d'un gabarit ; ni markdown, ni générateur, ni build |
| Langue des articles | Un article = une langue, avec `lang` correct. Traduction facultative, liée par `hreflang`. Pas de trilingue obligatoire |
| Landing | Garde son système actuel (une URL, trois langues masquées par CSS) jusqu'au chantier langues, qui est reporté |
| Navigation | Icône de maison en SVG en ligne (pas d'emoji) + « Blog », avant le sélecteur de langue |
| Français | À la racine, sans dossier `/fr/` |
| Autres langues | `/en/`, `/nl/` |
| `x-default` | `/en/` (repli universel) |
| Détection de la langue du navigateur | Plus de changement automatique de contenu une fois les URL séparées. Bannière de suggestion non bloquante envisagée : **à voir au moment opportun** |
| Interactions | Pas de commentaires ni de formulaires ; les échanges restent sur le groupe Facebook |
| Index du blog | Pas de pagination, recherche ni tags avant 15 à 20 articles. `date` et `tags` prévus dans les métadonnées |
| Mises à jour | Fichiers patch regroupant plusieurs changements (pas de mini-passes) |

## Structure d'URL cible
| Contenu | Fichier | URL |
|---|---|---|
| Accueil FR | `index.html` | `/` |
| Accueil EN, NL | `en/index.html`, `nl/index.html` | `/en/`, `/nl/` (chantier langues) |
| Index du blog | `blog/index.html` | `/blog/` |
| Article FR | `blog/<slug>.html` | `/blog/<slug>` |
| Article EN, NL | `en/blog/<slug>.html`, `nl/blog/<slug>.html` | `/en/blog/<slug>`, `/nl/blog/<slug>` |
| Ressources partagées | `site.css`, `site.js`, icônes, images | racine, chemins absolus |

- Avant le chantier langues, il n'y a qu'**une** page d'index (`/blog/`), avec un badge de langue par article. Elle sera scindée par langue au chantier langues ; les articles ne bougent pas.
- Forme unique des URL (liens, `canonical`, sitemap) : `/blog/` avec slash final pour l'index, sans `.html` ni slash final pour les articles.
- Slugs : sans accents, sans date, stables. Un slug partagé ne change plus ; sinon prévoir un `_redirects`.

## Navigation
- `[maison] [Blog]` puis le sélecteur de langue, sur toutes les pages. Vrais liens dans un `<nav>`, `aria-current="page"` sur l'onglet actif (pas de rôle ARIA `tab`, réservé aux panneaux d'une même page).
- Sur un article, l'onglet Blog reste mis en évidence (`aria-current="true"`) et un lien « ← Blog » figure en haut et en bas.
- Pas d'onglet par article ni de menu déroulant.
- Onglet actif repérable autrement que par la couleur (soulignement). Zone tactile d'au moins 44 px.
- Étroit (moins de 400 px environ) : icône de maison seule. Elle garde un nom accessible (`aria-label`) dans les trois langues.

## Comportement du blog
- **Index** : cartes du plus récent au plus ancien, carte entière cliquable, titre, date, une ou deux phrases, badge de langue.
- **Zéro article** : message doux (« Pas encore d'articles ») et lien vers le groupe Facebook. Page en `noindex` et absente du sitemap. À la première publication : on remplace le message par la première carte, on retire le `noindex`, on ajoute l'URL au sitemap.
- **Article** : tout (habillage compris) dans la langue de l'article. Résumé court en tête, colonne d'environ 65 caractères, texte de 17 à 18 px, intertitres, date de publication et « mis à jour le ». Images avec `alt`, `width`/`height`, `loading="lazy"`, poids raisonnable. Pas de « nouveau ! », de compteur ni de défilement infini.
- **Sélecteur de langue sur un article** : n'affiche que les traductions existantes (« Cet article existe aussi en : EN »). Cas sans traduction : voir questions ouvertes.
- **Ton** : aucune promesse de santé plus forte que ce que fait l'application ; « outil informatif, pas un dispositif médical » et la mention GoatCounter figurent en pied de page de toutes les pages.

## Pistes écartées
- **Bascule JS (onglets dans une même page)** : pas d'URL par article, pas d'aperçu de partage propre, pas indexable.
- **Habillage trilingue autour d'un article monolingue** : mélange de langues sur une même page, déconseillé par Google. Le mécanisme `data-fr/en/nl` ne sert donc jamais pour le corps d'un article.
- **Markdown, générateur, build** : disproportionné pour peu d'articles. Si l'écriture devenait pénible : script local générant le HTML commité, toujours sans build sur Cloudflare.
- **`articles.json` + JS pour l'index** : invisible sans JS, moins bien indexé.
- **Commentaires, formulaires** : modération et surface d'attaque pour peu de bénéfice.
- **Dossier `/fr/`** : obligerait à changer le rôle de `/` (page de choix ou redirection). Français à la racine : aucune URL existante ne bouge.
- **Anglais à la racine** : déplacerait le français et ferait réindexer `/`. Seul `x-default` pointe vers `/en/`.
- **Redirection automatique selon la langue** (JS ou `Accept-Language` côté Cloudflare) : déconseillée par Google, risque de boucles avec le bouton « retour ». Une redirection selon un choix mémorisé n'est pas retenue non plus pour l'instant.
- **Emoji maison** : rendu variable selon l'appareil, couleur non pilotable, pas d'état actif.
- **Blog d'abord sur une structure provisoire** : aurait obligé à le refaire. D'où les URL définitives dès le départ.

## Pièges techniques
1. **Chemins absolus** (`/icon-192.png`, `/site.css`) dès qu'une page est dans un sous-dossier ; les chemins relatifs actuels casseraient.
2. **GoatCounter** : `window.goatcounter` est figé à `HOMEPAGE-load`. Un chemin par page (`BLOG-liste`, `BLOG-<slug>`). Pas de nouveau script ni hôte tiers sur les pages du blog ; tout nouveau service impose de mettre à jour la mention du pied de page.
3. **Flash de langue** : appliquer `lang` dès le `<head>` plutôt qu'en fin de `<body>` (le sélecteur reste inchangé).
4. **CSS et JS en ligne** : mutualiser l'en-tête, le pied de page et la typographie dans `site.css`, la langue dans `site.js`. Le HTML d'en-tête et de pied de page reste dupliqué dans chaque page (assumé). Le CSS propre à la landing reste en ligne.
5. **Métadonnées par page** : `title`, `description`, `canonical`, `og:*`, JSON-LD (`BlogPosting` pour un article), entrée dans le sitemap.
6. **`hreflang`** (pour les traductions) : réciproque et auto-référencé, URL absolues, un seul emplacement (le sitemap, vu le nombre de pages), `x-default` vers `/en/`. Codes de langue ISO 639-1.
7. **Chaque fichier de la branche est probablement servi tel quel** (c'est déjà le cas de `docs/` et de `Temoignages.txt`) : ni brouillon ni donnée personnelle commités. Les brouillons restent en local. À confirmer : le répertoire de sortie du projet Cloudflare est la racine du dépôt.
8. **`_headers`** (`X-Robots-Tag: index, follow`) : ne pas le supprimer sans vérifier. Hypothèse à confirmer : il neutralise le `noindex` que Cloudflare Pages applique par défaut aux déploiements de prévisualisation sur `*.pages.dev`, ce qui supposerait que `home.pacingcount.pages.dev` soit un alias de la branche `home` du projet `pacingcount`. Une page en `noindex` par balise `<meta>` doit rester non indexée malgré cet en-tête (la règle la plus restrictive s'applique) : à contrôler par l'inspection d'URL après déploiement.
9. **Doublons de prévisualisation** : chaque commit crée une URL de prévisualisation au même contenu ; c'est le `canonical` qui évite le doublon, donc il est obligatoire sur chaque page.
10. **Traduction automatique du navigateur** : elle n'influence pas le référencement (faite après coup chez le lecteur) mais sert de filet aux articles non traduits. Pages monolingues avec `lang` correct ; `translate="no"` sur « PacingCount » et les termes à conserver. Le vocabulaire de santé (pacing, crash, MPE/PEM, EM/SFC ↔ ME/CFS ↔ ME/CVS) se traduit mal automatiquement, et le texte des images n'est pas traduit.
11. **URL `pages.dev` dans les `canonical`, `og:*`, JSON-LD et sitemap** : un domaine propre plus tard impliquerait de tout réécrire, avec des redirections 301.

## Passes
Chaque passe est livrée en un fichier patch vérifié par `git apply --check` sur une copie propre de `home`. Pas de numéro de version sur cette branche. Après chaque passe : captures de rendu (320, 360, 768 et 1280 px), vérification des trois langues, test sur appareil par le développeur (Windows, Android Chrome) sur l'URL de prévisualisation.

### Passe A : socle, navigation, index vide
- `site.css` : en-tête, navigation, sélecteur de langue, pied de page, bases typographiques (règles extraites de `index.html`).
- `site.js` : langue (lecture de `localStorage`, sinon langue du navigateur ; application de `lang` dès le `<head>`).
- En-tête commun (logo, nom, `[maison] [Blog]`, sélecteur) sur `index.html` et `blog/index.html`.
- `blog/index.html` : état vide trilingue, `noindex`, chemin GoatCounter `BLOG-liste`, `canonical`, `og:*`, hors sitemap, pied de page identique à la landing.
- Mise à jour de `docs/maintenance-landing.md` (section Structure).
- **Ne touche pas à** : le contenu des sections de la landing (héros, témoignages, communauté, partenaires), les textes du pied de page et ses liens légaux, `Temoignages.txt`, `_headers`, `sitemap.xml`, les fichiers de vérification des moteurs de recherche.

### Passe B : gabarit d'article, contrôle, premier contenu
- `docs/modele-article.html` : gabarit (métadonnées, JSON-LD `BlogPosting`, `lang`, lien « ← Blog », sélecteur conditionnel, `noindex` à retirer à la copie).
- Styles d'article dans `site.css`.
- `docs/controle-site.mjs` : contrôle local optionnel (Node) : titre, description, `canonical` et `lang` par page, cohérence sitemap ↔ pages, liens des cartes ↔ fichiers, réciprocité des `hreflang`, complétude FR/EN/NL des blocs `data-*`.
- Checklist de publication finalisée dans `docs/maintenance-landing.md`.
- Premier article réel (contenu à fournir) : fichier, carte dans l'index, entrée de sitemap, index en indexable. Sans article prêt, la passe livre le gabarit et l'outil, et l'index garde son état vide.
- **Ne touche pas à** : la page d'accueil, au-delà de ce que la passe A a déjà posé.

### Après les passes (hors code)
Soumission du sitemap dans les outils pour webmasters (Google, Bing), inspection d'URL de l'index et du premier article, aperçu de partage sur Facebook.

## Checklist de publication d'un article (provisoire jusqu'à la passe B)
1. Copier `docs/modele-article.html` vers `blog/<slug>.html` (français) ou `en/blog/<slug>.html`, `nl/blog/<slug>.html`.
2. Renseigner : `lang`, `title`, `description`, `canonical`, `og:*`, JSON-LD (dates de publication et de mise à jour), chemin GoatCounter `BLOG-<slug>`, contenu. Retirer le `noindex` du gabarit.
3. Ajouter la carte en tête de `blog/index.html` (pour le premier article : retirer aussi le message vide et le `noindex` de l'index).
4. Ajouter l'URL au `sitemap.xml` (avec les liens `hreflang` en cas de traduction).
5. Traduction : liens `hreflang` réciproques et sélecteur de langue sur chaque version.
6. Relire : aucune promesse de santé plus forte que l'application, aucun témoignage sans accord, images avec `alt`.
7. Contrôle local, puis aperçu mobile ; après déploiement, inspection d'URL et aperçu de partage.

## Questions ouvertes
1. **Premier article** : langue (français ?), sujet, prêt ou non.
2. **Sélecteur de langue d'un article non traduit** : masqué, ou affiché en grisé avec une indication.
3. **Libellé à côté de la maison** : « Accueil » sur écran large, ou icône seule partout.
4. **`/en/blog/` et `/nl/blog/` avant le chantier langues** : 404, ou redirection (`_redirects`) vers `/blog/`. À trancher à la première traduction.
5. **Bannière de suggestion de langue** : à voir au moment opportun.
6. **Cloudflare** : confirmer que `home.pacingcount.pages.dev` est un alias de la branche `home` et quel est le répertoire de sortie.

## Idées non réalisées
Flux RSS ; page FAQ (la navigation devra alors accepter un troisième lien sans menu burger) ; script local de génération des pages si la rédaction devient pénible ; bannière de suggestion de langue ; garde-fou local de comparaison des trois versions de la landing au chantier langues ; domaine propre.
