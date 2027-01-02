# Chantier : site multilingue, blog et mode d'emploi (branche `home`)

Note de travail (le dépôt est public : rien de personnel ici). Elle fixe les décisions des 2026-12-15, 2026-12-27 et 2026-12-31 pour ne pas rouvrir le débat, et le découpage en passes. Elle complète `maintenance-landing.md`.

## État
- 2026-12-15 : cadrage du blog. Une « passe A » (navigation et index du blog sur l'ancienne structure) a été préparée mais **jamais appliquée** : elle est abandonnée (voir « Pistes écartées »).
- 2026-12-27 : cadrage élargi : landing traduite en trois pages dès maintenant, en-tête révisé, mode d'emploi, SEO propre à chaque langue. Décisions ci-dessous validées. Aucun code du site écrit.
- 2026-12-31 : décisions complémentaires (titres, événements GoatCounter par langue, ancres du mode d'emploi, ordre des passes : mode d'emploi avant blog, onglet Blog seulement avec le premier article). Toujours aucun code du site écrit.
- 2026-12-31 : passe 1 livrée (accueil en trois langues), testée en local, pas encore publiée.
- 2027-01-01 : passe 2 préparée : barre d'onglets, mode d'emploi en français, pages d'attente EN et NL, règle de langue et habillage définitifs de la bannière. Prochaine étape : voir l'entrée suivante.
- 2027-01-02 : passe 2b appliquée (corrections du mode d'emploi, installation). **Règle de publication révisée** : on peut publier avant les traductions du guide ; les pages d'attente EN/NL sont indexables (pas de `noindex`) et dans le sitemap sans `hreflang`. Passe 2c : versionnage du site par étiquettes Git (`home-1.0` = page unique, `home-2.0` = première version trilingue, puis 2.x, 3.0 = blog), journal `journal-home.md`, outil `docs/outils/sync-entete-pied.js`, guides dans le sitemap, date du guide. Suite prévue : traduction EN/NL du mode d'emploi, publication de la 2.0, puis passe 3 (blog).

## Objectif
Faire de la landing un petit site : trois onglets (Accueil, Mode d'emploi, Blog) avant le choix de langue, en trois langues réelles (une URL par langue), sans changer l'URL actuelle `/`. Les onglets apparaissent au fur et à mesure : Mode d'emploi avec la passe 2, Blog avec le premier article.
- **Mode d'emploi** : une page par langue, consultable depuis l'application.
- **Blog** : articles en nombre modeste (jamais des centaines).
- Poser dès maintenant les URL définitives.

## Pourquoi traduire la landing maintenant (2026-12-27)
Le chantier langues était d'abord reporté. Il est avancé :
- Le coût est minimal aujourd'hui (une seule page) ; chaque page ajoutée (blog, mode d'emploi, articles) le multiplierait.
- Les trois traductions existent déjà dans `index.html` : il s'agit de scinder, pas de traduire. C'est vérifiable (textes comparés à l'original).
- Poids **mesuré** le 2026-12-27 (Chromium, écran de 390 px) : la landing actuelle télécharge 10 images (environ 2,4 Mo) pour tous les visiteurs, car les images masquées sont chargées quand même. Seuls environ 0,5 Mo (FR) ou 1,0 Mo (EN, NL) sont affichés. Une page par langue ne charge que ses images.
- Plus de triplication `data-fr/en/nl` ni de script de langue : HTML plus simple, balises SEO propres à chaque langue.
- Le mode d'emploi et le blog naissent directement dans chaque langue, sans refonte ensuite.

## Décisions validées
| Sujet | Décision |
|---|---|
| Architecture | Pages HTML séparées (une URL par page), pas de bascule JS dans une même page |
| Langues | Une page par langue : `/` (français), `/en/`, `/nl/`. Français à la racine, sans dossier `/fr/`. `x-default` vers `/en/` |
| Contenu d'une page | Entièrement dans sa langue : `lang`, textes, métadonnées, images |
| Sélecteur de langue | Un `<select>` qui mène à la page équivalente (jamais de changement de contenu sur place). Liens de repli dans `<noscript>` |
| Détection de la langue | Pas de redirection ni de changement automatique. **Bannière de suggestion** non bloquante, dans la passe 1 (voir Passe 1). Seul le choix explicite est mémorisé |
| En-tête | Option A (voir « Navigation ») |
| Onglets | Accueil, Mode d'emploi, Blog. L'onglet Mode d'emploi apparaît avec la passe 2, dans les trois langues (pages d'attente temporaires en EN et NL tant que la traduction n'est pas prête). L'onglet Blog **n'apparaît qu'avec le premier article** (2026-12-31). La passe 1 n'a pas de barre d'onglets : un seul onglet n'aurait pas de sens |
| Libellés | FR : Accueil, Mode d'emploi, Blog. EN : Home, User guide, Blog. NL : Home, Handleiding, Blog |
| Mode d'emploi | Une seule page par langue, `/guide/` (même nom de dossier dans les trois langues), sections bien délimitées, contrat d'ancres (voir « Mode d'emploi ») |
| Liste des articles | Écrite à la main dans l'index de chaque langue (pas d'`articles.json`) |
| Rédaction | HTML à partir d'un gabarit ; ni markdown, ni générateur, ni build |
| Langue des articles | Un article = une langue, avec `lang` correct. Traduction facultative, liée par `hreflang`. Pas de trilingue obligatoire |
| Habillage d'un article | Navigation, dates (en toutes lettres, avec `<time datetime>`), « ← Blog » et pied de page sont écrits dans la langue de l'article, directement dans son HTML. Une traduction est une copie avec ces textes dans l'autre langue |
| Sélecteur sur un article | Masqué quand il n'y a pas de traduction ; sinon une ligne « Cet article existe aussi en : EN ». Il mène à la traduction, il ne change jamais la langue sur place |
| Titre de la page d'accueil | Le titre actuel (EN) reste identique ; les titres FR et NL en sont des traductions. « Official Website / Site officiel » est conservé (validé le 2026-12-31 : clarté et confiance dans les résultats de recherche) |
| Statistiques (GoatCounter) | Événements du site suffixés par la langue **en majuscules** dans les trois langues (`-FR`, `-EN`, `-NL`) ; noms des clics renommés (voir « Pièges techniques », n° 2). Événements de l'application inchangés |
| Associations | Une par ligne, sans tiret ; noms non traduits, dans les trois langues |
| Règle de la bannière (2027-01-01) | On lit la liste des langues du navigateur dans l'ordre : la **première langue que le site propose** (FR, EN, NL) décide. Si c'est la langue de la page : pas de bannière. Sinon la bannière propose cette langue. Aucune langue gérée dans la liste : elle propose l'anglais (x-default), sauf sur une page anglaise. Habillage : fond noir, globe avant le lien, croix × |
| Pages d'attente du mode d'emploi (2027-01-01) | `/en/guide/` et `/nl/guide/` existent dès la passe 2, avec un message dans leur langue et un lien « available in French ». Temporaires. **Révisé le 2027-01-02** : elles peuvent être publiées avant la traduction ; pas de `noindex` (un `noindex` retiré plus tard peut retarder l'indexation : la Search Console garde longtemps la trace), pas de script de transmission d'ancre ; elles sont dans le sitemap **sans `hreflang`** (pour que les personnes anglophones ou néerlandophones ne soient pas dirigées vers une page d'attente au lieu du guide français). Les liens de l'application (`/<langue>/guide/#<id>`) existent ainsi dès le premier jour |
| Ordre des passes | 1 : accueil en trois langues ; 2 : mode d'emploi ; 3 : blog (validé le 2026-12-31) |
| Interactions | Pas de commentaires ni de formulaires ; les échanges restent sur le groupe Facebook |
| Index du blog | Pas de pagination, recherche ni tags avant 15 à 20 articles. `date` et `tags` prévus dans les métadonnées |
| Mises à jour | Fichiers patch regroupant plusieurs changements (pas de mini-passes) |

## Structure d'URL cible
| Contenu | Fichier | URL |
|---|---|---|
| Accueil | `index.html`, `en/index.html`, `nl/index.html` | `/`, `/en/`, `/nl/` |
| Index du blog | `blog/index.html`, `en/blog/index.html`, `nl/blog/index.html` | `/blog/`, `/en/blog/`, `/nl/blog/` |
| Article | `blog/<slug>.html`, `en/blog/<slug>.html`, `nl/blog/<slug>.html` | `/blog/<slug>`, `/en/blog/<slug>`, `/nl/blog/<slug>` |
| Mode d'emploi | `guide/index.html`, `en/guide/index.html`, `nl/guide/index.html` | `/guide/`, `/en/guide/`, `/nl/guide/` |
| Ressources partagées | `site.css`, `site.js`, icônes | racine, chemins absolus |
| Images | `ScreenshotFR.png`, `ScreenshotEN.png`… | chaque page référence celles de sa langue |

- Forme unique des URL (liens, `canonical`, sitemap) : slash final pour les index et le mode d'emploi, ni `.html` ni slash final pour les articles.
- Slugs d'articles : sans accents, sans date, stables. Un slug partagé ne change plus ; sinon prévoir un `_redirects`.

## Navigation (option A)
- **À partir de 640 px** : une ligne. Logo et nom à gauche ; onglets puis sélecteur de langue à droite.
- **En dessous de 640 px** : ligne 1 = logo, nom, sélecteur ; ligne 2 = barre d'onglets pleine largeur. Les libellés restent toujours visibles (plus d'icône seule, plus de texte masqué).
- **Passe 1** : seulement logo, nom et sélecteur, sans barre d'onglets (un seul onglet n'aurait pas de sens). La barre (Accueil, Mode d'emploi) est en place depuis la passe 2 ; l'onglet Blog s'y ajoutera avec le premier article.
- Le nom « PacingCount » est **toujours visible** : le logo seul ne suffit pas. Logo et nom forment un lien vers l'accueil ; l'onglet « Accueil » (icône de maison en SVG, pas d'emoji) reste.
- Vrais liens dans un `<nav>`, `aria-current="page"` sur l'onglet actif (pas de rôle ARIA `tab`, réservé aux panneaux d'une même page). Onglet actif souligné (pas seulement coloré). Zone tactile d'au moins 44 px.
- Sur un article, l'onglet Blog reste mis en évidence (`aria-current="true"`) et un lien « ← Blog » figure en haut et en bas. Pas d'onglet par article ni de menu déroulant.
- **Mesuré** (aperçu du 2026-12-27, écran de 360 × 640) : en-tête de 108 px au lieu de 80 ; le bas du premier bouton « Lancer l'application » passe de 583 à 611 px. Les trois libellés ont été testés à 320, 360, 639, 640 et 768 px dans les trois langues, avec trois onglets : aucun débordement. Si le bouton descend trop, on peut réduire l'espace de 60 px au-dessus de lui.

## Comportement du blog
- **Index** (un par langue) : cartes du plus récent au plus ancien, carte entière cliquable, titre, date, une ou deux phrases. Il ne liste que les articles existant dans sa langue ; si utile, une ligne « D'autres articles sont disponibles en français ».
- **Zéro article** : l'onglet Blog n'est pas affiché. Si l'index existe quand même, il porte un message doux (« Pas encore d'articles ») et un lien vers le groupe Facebook, sans lien depuis la navigation ; page en `noindex` et absente du sitemap. À la première publication : on affiche l'onglet Blog dans l'en-tête des pages, on remplace le message par la première carte, on retire le `noindex`, on ajoute l'URL au sitemap.
- **Article** : tout (habillage compris) dans la langue de l'article. Résumé court en tête, colonne d'environ 65 caractères, texte de 17 à 18 px, intertitres, date de publication et « mis à jour le ». Images avec `alt`, `width`/`height`, `loading="lazy"`, poids raisonnable. Pas de « nouveau ! », de compteur ni de défilement infini.
- **Ton** : aucune promesse de santé plus forte que ce que fait l'application ; « outil informatif, pas un dispositif médical » et la mention GoatCounter figurent en pied de page de toutes les pages.

## Mode d'emploi
**Une seule page par langue**, plutôt que plusieurs pages courtes (choix du 2026-12-27) :
- Trois fichiers à maintenir au lieu de trois par thème ; traduction d'un bloc.
- Le contenu complet est dans un seul document pour les moteurs et les assistants.
- Un lien vers une ancre disparue ouvre quand même la page ; une page supprimée donnerait une 404.

**Règles de rédaction**
- Chaque section : courte (mesuré le 2027-01-01 sur un téléphone de 390 × 800 px : de 0,7 à 2,4 écrans), compréhensible seule (pas de « voir plus haut »), « ↑ Sommaire » à la fin. Sommaire en haut de page, qui porte le titre de la page. Pas de phrase « En bref » (supprimée le 2027-01-01 : les sections sont déjà courtes).
- La section visée par un lien (`#id`) est mise en évidence (CSS `:target`) et s'arrête sous l'en-tête (décalage de défilement). Les sections restent visibles : pas d'accordéon fermé par défaut (contenu absent de la recherche dans la page et peu accessible).
- Chaque page indique la version de l'application concernée et sa date de mise à jour (l'application évolue vite en bêta). Peu de captures : elles existent en trois langues et vieillissent vite.

**Hébergement et liens depuis l'application**
- Le mode d'emploi est sur le site (en ligne), pas embarqué dans la PWA (légèreté).
- L'application construit l'adresse : `/<langue>/guide/#<id>`, sans préfixe pour le français. Ces liens seront figés dans les versions installées sur les téléphones.

**Contrat d'ancres**
- Identifiants en anglais, minuscules, tirets, **identiques dans les trois langues**.
- Jamais renommés ni supprimés. Une section supprimée garde son ancre, avec un renvoi.
- Le brouillon français existe (tenu hors dépôt ; exactitude vérifiée par le développeur le 2026-12-31). Identifiants validés le 2026-12-31 ; le contrat devient contraignant à la première publication du mode d'emploi, avant que l'application n'en fige des liens :

| Identifiant | Section (FR) | Statut |
|---|---|---|
| `about` | But de l'application (ajouté le 2027-01-01 en scindant la 1re section) | validé |
| `install` | Installation | validé |
| `track` | Mesurer au quotidien | validé |
| `fix-mistakes` | En cas d'oubli ou d'erreur (sous-section de `track`) | validé |
| `period-types` | Choisir ses types de périodes | validé |
| `profiles` | Profils prédéfinis (sous-section de `period-types`) | validé |
| `results` | Visualiser ses résultats et leur évolution | validé |
| `custom-details` | Personnaliser les détails chiffrés (sous-section de `results`) | validé |
| `long-term-graph` | Graphique d'évolution à long terme (sous-section de `results`) | validé |
| `daily-notes` | Notes et événements de la journée | validé |
| `alerts` | Alertes de périodes | validé |
| `backup-restore` | Sauvegarder et restaurer | validé |
| `faq` | Questions fréquentes (FAQ) | validé |
| `community` | Groupe des utilisateurs·trices | validé |

**Depuis le 2027-01-01, les pages HTML du guide sont la référence** (le brouillon tenu hors dépôt n'est plus mis à jour ; les traductions partent du HTML). Le brouillon utilisait des ancres françaises (`#sauvegarder-et-restaurer`) : elles sont remplacées par ces identifiants. Les liens vers le site y deviennent relatifs et propres à chaque langue. Les libellés de boutons cités en EN et NL reprennent ceux de l'application (`translations.js`).

**Traductions** : un glossaire (`docs/glossaire.md`) fixe les termes (pacing, crash, MPE/PEM, EM/SFC ↔ ME/CFS ↔ ME/CVS, Covid long ↔ Long COVID…). Le contrôle vérifie que les trois versions ont les mêmes identifiants de sections (à faire à la livraison des traductions). En attendant, EN et NL sont des pages d'attente (voir le tableau des décisions).

**Limites** : GoatCounter ne voit qu'une page (option : compter les clics du sommaire). Au-delà d'une dizaine de sections, on pourra scinder en gardant la page actuelle comme sommaire, sans casser les liens de l'application.

## SEO : un jeu complet par langue
**Principe : on découpe l'existant par langue, on ne réinvente pas** (décision du 2026-12-27).

**État avant (2026-12-27), mélangé** : `title` entièrement en anglais ; description en français avec des termes anglais ; `og:title` bilingue ; `twitter:title` mixte ; JSON-LD avec `inLanguage` à trois langues ; `og:locale` `fr_FR` avec deux alternatives ; sitemap à une seule URL ; HTML servi contenant les trois langues.

**Titres** (`<title>`) :
| Langue | Titre | Statut |
|---|---|---|
| EN | `PacingCount \| ME/CFS App \| Official Website` | inchangé |
| FR | `PacingCount \| Application EM/SFC \| Site officiel` | traduction, validé le 2026-12-31 |
| NL | `PacingCount \| ME/CVS-app \| Officiële website` | traduction, validé le 2026-12-31 (vérifier « ME/CVS » avec le titre NL actuel du code) |

Titres des pages du mode d'emploi (proposition, à valider à la passe 2), même schéma avec le rôle de la page en dernier : `PacingCount | ME/CFS App | User guide`, `PacingCount | Application EM/SFC | Mode d'emploi`, `PacingCount | ME/CVS-app | Handleiding`.

**Autres balises**, dérivées de l'existant :
- `og:title` : « PacingCount - Mesurer son pacing, en douceur » ; « PacingCount - Track your pacing gently » ; « PacingCount - Je pacing meten, op een zachte manier ».
- `twitter:title` : « PacingCount - Pacing EM/SFC » ; « … ME/CFS » ; « … ME/CVS ».
- Descriptions : traductions de la description actuelle, validées à la passe 1.

**Contraintes de rédaction** : aucune promesse plus forte que l'application ; pas de vocabulaire de soin ; pas de mention de vie privée dans les métadonnées (la formule est « données **saisies** » : voir `maintenance-landing.md`) ; pas de « recommandé » (accord écrit).

**Par page** : `lang`, `canonical` vers elle-même, `hreflang` pour les trois langues et `x-default` vers `/en/` (dans le sitemap), `og:locale` propre avec les alternatives, `og:image` de la langue, JSON-LD avec un seul `inLanguage`, `alternateName` « Pacing Count » conservé dans chaque langue, `alt` des images dans la langue.

**Requêtes observées dans la Search Console (2026-12-27)** : « pacingcount », « pacing count », « pacing app ». La priorité est donc la marque (et sa variante en deux mots) plus « pacing app ». Le titre actuel contient la marque et « app » : il est conservé. Le mot « pacing » seul n'y figure pas (la marque le contient en un seul mot) ; il est présent dans la description, le titre de page (h1) et le texte. L'ajouter au titre est une piste à tester plus tard avec les données, pas une décision.

**Attentes** : Google peut réécrire titres et descriptions ; l'effet n'est pas chiffrable pour un site de niche. Le bénéfice sûr est la clarté (une langue par page, aperçus de partage cohérents). Pour Bing, aucune consigne officielle sur le multilingue n'a été trouvée (2026-12-27) : la structure prévue est la pratique de référence, à observer dans Bing Webmaster Tools.

## Pistes écartées
- **Passe A (navigation et index du blog sur l'ancienne structure)** : préparée le 2026-12-15, jamais appliquée, abandonnée au profit de la passe 1. Reste réutilisable : le CSS de navigation (à adapter à l'option A) et les tests de rendu.
- **Reporter le chantier langues** : le coût de migration augmente avec chaque page.
- **En-tête sur une ligne avec nom ou logo masqué (option B)** et **menu burger** : le nom doit rester visible ; le burger cache la navigation à un public fatigué ; une ligne ne tient pas à trois onglets.
- **Mode d'emploi en plusieurs pages** : d'abord envisagé, écarté (voir « Mode d'emploi »).
- **Libellés « Guide », « Manuel », « Aide »** : « Guide » évoque un guide du pacing lui-même (contenu de santé) ; « Manuel » sonne technique ; « Aide » évoque le dépannage (il peut rester le nom de l'entrée dans l'application).
- **Mode d'emploi embarqué dans la PWA** : alourdit l'application.
- **Masquer l'onglet Mode d'emploi dans les langues sans traduction** : écarté le 2027-01-01 au profit de pages d'attente temporaires (les liens de l'application doivent exister dès le premier jour).
- **`noindex` et script de transmission d'ancre sur les pages d'attente** : écartés (2027-01-01, confirmé le 2027-01-02 : publier avant la traduction est acceptable, et un `noindex` ensuite retiré risque de ralentir l'indexation une fois les traductions en ligne).
- **Bannière selon « une langue quelconque du navigateur correspond à la page »** : remplacée le 2027-01-01 par « première langue proposée par le site » (plus fidèle à la préférence principale).
- **Réinventer les titres** : on traduit l'existant.
- **Titre « Homepage / Page d'accueil »** à la place de « Official Website / Site officiel » : examiné le 2026-12-31 et écarté. Aucun effet de classement connu dans un sens ou dans l'autre ; « officiel » apporte un peu de clarté et de confiance dans les résultats de recherche.
- **Bascule JS (onglets dans une même page)** : pas d'URL par article, pas d'aperçu de partage propre, pas indexable.
- **Habillage trilingue autour d'un article monolingue** et **index trilingue par `data-fr/en/nl`** : mélange de langues sur une page, déconseillé par Google.
- **Markdown, générateur, build** : disproportionné pour peu de pages. Si l'écriture devenait pénible : script local générant le HTML commité, toujours sans build sur Cloudflare.
- **`articles.json` + JS pour l'index** : invisible sans JS, moins bien indexé.
- **Commentaires, formulaires** : modération et surface d'attaque pour peu de bénéfice.
- **Dossier `/fr/`** : obligerait à changer le rôle de `/`. Français à la racine : aucune URL existante ne bouge.
- **Anglais à la racine** : déplacerait le français et ferait réindexer `/`. Seul `x-default` pointe vers `/en/`.
- **Redirection automatique selon la langue** (JS ou `Accept-Language` côté Cloudflare) : déconseillée par Google, risque de boucles avec le bouton « retour ».
- **Emoji maison** : rendu variable selon l'appareil, couleur non pilotable, pas d'état actif.

## Pièges techniques
1. **Chemins absolus** (`/icon-192.png`, `/site.css`) dès qu'une page est dans un sous-dossier. Pour tester en local, servir la racine du dépôt avec un petit serveur (par exemple `python -m http.server`) : l'ouverture directe du fichier ne trouve plus les ressources.
2. **GoatCounter** : `window.goatcounter` est défini en ligne dans chaque page : un chemin par page. **Décision du 2026-12-31 : les trois langues sont suffixées** (aucune ne garde l'ancien nom : il agrège toutes les langues, le garder pour le français ferait croire à une baisse). Pas de nouveau script ni hôte tiers ; tout nouveau service impose de mettre à jour la mention du pied de page.

   | Ancien nom (toutes langues, historique) | Nouveau nom (`<L>` = `FR`, `EN`, `NL`) | Emplacement |
   |---|---|---|
   | `HOMEPAGE-load` | `HOMEPAGE-load-<L>` | chargement de l'accueil |
   | `HOMEPAGE-top-app-click` | `HOMEPAGE-app-btn1-<L>` | 1er bouton « Lancer l'application » |
   | `HOMEPAGE-top-facebook-click` | `HOMEPAGE-Facebook-btn1-<L>` | lien Facebook sous ce bouton |
   | `HOMEPAGE-launch-app-click` | `HOMEPAGE-app-btn2-<L>` | 2ᵉ bouton, milieu de page |
   | `HOMEPAGE-facebook-group-click` | `HOMEPAGE-Facebook-btn2-<L>` | bouton de la section communauté |
   | (nouveau, passe 2) | `GUIDE-load-<L>` | chargement du mode d'emploi |

   Le titre GoatCounter (`data-goatcounter-title`) reprend le nom de l'événement. Pas d'autre événement nouveau (pas de comptage de la bannière ni du changement de langue). **Les événements de l'application ne changent pas.** Noter dans `maintenance-landing.md` la date de bascule : les anciens noms s'arrêtent à ce jour.
3. **En-tête et pied de page dupliqués** dans chaque page : délimités par des commentaires-marqueurs identiques partout, pour pouvoir les remplacer en masse. **Décidé le 2027-01-02** : l'outil `docs/outils/sync-entete-pied.js` (Node) est versé dans le dépôt ; il génère les deux blocs des six pages (voir `maintenance-landing.md`).
4. **CSS** : `site.css` (commun) et `landing.css` (propre à la landing, partagé par les trois pages pour ne pas être triplé en ligne).
5. **Métadonnées par page** : `title`, `description`, `canonical`, `og:*`, `twitter:*`, JSON-LD (`BlogPosting` pour un article), entrée dans le sitemap.
6. **`hreflang`** : réciproque et auto-référencé, URL absolues, un seul emplacement (le sitemap), `x-default` vers `/en/`. Codes de langue ISO 639-1.
7. **Tout le dépôt est servi tel quel** (confirmé le 2026-12-15 : `docs/` est accessible en ligne, comme `Temoignages.txt`) : ni brouillon ni donnée personnelle commités. Les brouillons restent en local. Le réglage « répertoire de sortie » du projet Cloudflare est commun à toutes les branches (app et landing) : ne pas y toucher.
8. **`_headers`** (`X-Robots-Tag: index, follow`) : ne pas le supprimer sans vérifier. `home.pacingcount.pages.dev` est bien un alias de la branche `home` du projet `pacingcount` (confirmé le 2026-12-15). Le `_headers` neutralise très probablement le `noindex` que Cloudflare Pages applique par défaut aux déploiements de prévisualisation sur `*.pages.dev` (comportement documenté par Cloudflare, non revérifié ici). Une page en `noindex` par balise `<meta>`, comme un index de blog sans article, doit rester non indexée malgré cet en-tête (la règle la plus restrictive s'applique) : à contrôler par l'inspection d'URL après déploiement.
9. **Doublons de prévisualisation** : chaque commit crée une URL de prévisualisation au même contenu ; c'est le `canonical` qui évite le doublon, donc il est obligatoire sur chaque page.
10. **Traduction automatique du navigateur** : elle n'influence pas le référencement (faite après coup chez le lecteur) mais sert de filet aux articles non traduits. Pages monolingues avec `lang` correct ; `translate="no"` sur « PacingCount » et les termes à conserver. Le vocabulaire de santé se traduit mal automatiquement, et le texte des images n'est pas traduit.
11. **URL `pages.dev` dans les `canonical`, `og:*`, JSON-LD et sitemap** : un domaine propre plus tard impliquerait de tout réécrire, avec des redirections 301.
12. **Fins de ligne** : `index.html` est en CRLF, les fichiers de `docs/` en LF. Les patchs conservent le CRLF d'`index.html` ; les nouveaux fichiers sont en LF. Les commandes d'application utilisent `--ignore-whitespace`.
13. **Poids des images** : les captures EN et NL (environ 0,9 Mo) pèsent le double de la capture FR (environ 0,4 Mo) (mesuré le 2026-12-27). Compression à étudier séparément ; non décidé.
14. **Sélecteur sans JavaScript** : un `<select>` ne navigue pas sans script ; d'où les liens de repli dans `<noscript>`.
15. **Mémorisation de la langue** : l'ancien site écrivait la clé `pacingcount_lang` pour **tous** les visiteurs (langue détectée, pas un choix). Elle n'est donc pas réutilisable : le choix explicite est dans `pacingcount_lang_choice`, le refus de la bannière dans `pacingcount_lang_banner_dismissed`. `site.js` supprime l'ancienne clé. Le retour arrière du navigateur peut restaurer une mauvaise valeur dans le `<select>` : `site.js` la resynchronise (`pageshow`).
16. **Publication** : `home.pacingcount.pages.dev` est l'alias public de cette branche. Un push sur `home` publie immédiatement. Tester en local avant, ou pousser sur une autre branche de travail (adresse de prévisualisation séparée). Les pages d'attente EN et NL peuvent être publiées avant leur traduction (règle révisée le 2027-01-02, voir « Mise en ligne d'une version » dans `maintenance-landing.md`).
17. **Version du mode d'emploi** : la ligne « version de l'application décrite » (en bas du guide) se met à jour à la main, avec la date (et le `lastmod` du sitemap), à chaque changement du guide (version lue sur `main`).
18. **Pied de page** : marges latérales de 20 px (le texte touchait les bords sur mobile) ; l'année du droit d'auteur (« 2026–2027 ») est générée par l'outil de synchronisation (constante `COPYRIGHT_YEARS`) : à mettre à jour chaque janvier.

## Passes
Chaque passe est livrée en un fichier patch vérifié par `git apply --check` sur une copie propre de `home`. Pas de `APP_VERSION` sur cette branche : les versions du site sont des étiquettes Git (`journal-home.md`). Après chaque passe : captures de rendu (320, 360, 768 et 1280 px), vérification des trois langues, test sur appareil par le développeur (Windows, Android Chrome) sur l'URL de prévisualisation.

### Passe 1 : accueil en trois langues, en-tête, SEO, bannière, événements
- Scission mécanique de `index.html` en `index.html` (FR), `en/index.html` et `nl/index.html`. Chaque version ne garde que les textes de sa langue. Vérifications : textes comparés à l'original par langue ; rendu comparé avant/après (hors en-tête).
- `site.css` (variables, en-tête option A sans barre d'onglets, boutons, pied de page) et `landing.css`. Marqueurs communs pour l'en-tête et le pied de page.
- Événements GoatCounter renommés et suffixés par langue (voir « Pièges techniques », n° 2). Associations : une par ligne, sans tiret, dans les trois langues.
- `site.js` : le sélecteur mène à la page équivalente ; **bannière de suggestion** : affichée seulement si la première langue préférée du navigateur que le site propose n'est pas celle de la page (à défaut : anglais) et si aucun choix explicite ni refus n'a été fait, dans la langue proposée, avec un lien et une croix (refus mémorisé) ; règle corrigée à la passe 2 ; aucune redirection. Liens de repli dans `<noscript>`.
- Balises SEO de chaque langue (voir « SEO »), sitemap à trois URL avec `hreflang`, `canonical`.
- Mise à jour de `docs/maintenance-landing.md` (structure, événements, date de bascule).
- **Ne touche pas à** : les textes légaux du pied de page (hors scission par langue), les témoignages (aucun texte modifié), `Temoignages.txt`, `_headers`, les fichiers de vérification des moteurs de recherche, les liens vers l'application.
- Vérifications prévues : textes identiques à l'original, rendu avant/après, `hreflang` réciproques, 320 à 1280 px, console, poids des images par page mesuré, test sur appareil.

### Passe 2 : mode d'emploi
- Pages `guide/` : français complet à partir du brouillon (10 sections, « ↑ Sommaire », ancres du contrat, surlignage `:target`, version de l'application décrite lue sur `main` et date **en bas de page**, avant le pied de page ; la phrase « outil informatif, pas un dispositif médical » n'est pas répétée : elle est dans le pied de page ; l'Installation propose un vrai bouton « Lancer l'application » et une procédure manuelle Android et iOS, libellés à vérifier sur appareil), pages d'attente EN et NL, titres et balises SEO, `GUIDE-load-<L>`. Feuille de style propre : `guide.css`.
- Barre d'onglets de l'option A sur toutes les pages (Accueil, Mode d'emploi) ; les options du sélecteur et les liens de repli mènent à la page équivalente (accueil ↔ accueil, guide ↔ guide).
- Bannière : règle de langue révisée et habillage définitif (voir le tableau des décisions).
- À faire : traductions EN et NL (glossaire `docs/glossaire.md`), contrôle des identifiants identiques, `hreflang` des trois guides dans `sitemap.xml` (voir « Mise en ligne d'une version » dans `maintenance-landing.md`). Ce n'est plus un préalable à la publication.
- Le lien depuis l'application se fait dans le dépôt de l'application (branche `dev`), hors de cette branche : à planifier séparément, une fois les identifiants publiés.

### Passe 2b : corrections du mode d'emploi (2027-01-02)
- Sommaire et titre fusionnés, section « But de l'application » séparée de « Installation » (10 entrées), « en bref » supprimés, disclaimer en double retiré, ligne de version déplacée en bas ; installation avec vrai bouton et procédure manuelle Android Chrome et iPhone Safari ; pied de page avec marges latérales et année « 2026–2027 ».

### Passe 2c : versionnage, outil, sitemap (2027-01-02)
- `docs/journal-home.md` (règle et historique des versions, étiquettes `home-X.Y`), outil `docs/outils/sync-entete-pied.js` (état et date d'usage dans son en-tête), trois guides dans le sitemap (`lastmod`, sans `hreflang`), date du guide au 2 janvier 2027, documentation (règle de publication révisée, liste de mise en ligne). Effet de bord voulu : le retour à la ligne parasite avant `<br>` dans le pied de page FR et EN est supprimé (rendu identique) pour que l'outil ne produise aucune différence.
- **Ne touche pas à** : textes légaux et témoignages, `_headers`, fichiers de vérification des moteurs de recherche, liens vers l'application, balises SEO, `site.js`, CSS.

### Passe 3 : blog
- Index du blog dans chaque langue (état vide, `noindex`), gabarit d'article (`docs/modele-article.html`) avec habillage par langue, styles d'article, JSON-LD `BlogPosting`.
- Contrôle local optionnel (`docs/controle-site.mjs`, Node) : `title`, description, `canonical` et `lang` par page, cohérence sitemap ↔ pages, liens des cartes ↔ fichiers, réciprocité des `hreflang`.
- Premier article réel si prêt (probablement une version FR et une version EN) : fichiers, cartes, sitemap, index en indexable. Sinon la passe livre le gabarit et l'outil, l'index garde son état vide et l'onglet Blog reste masqué.
- Pas de `_redirects` nécessaire : les index existent dans chaque langue dès le départ.

### Après les passes (hors code)
Soumission du sitemap dans les outils pour webmasters (Google, Bing), inspection d'URL, aperçu de partage sur Facebook.

## Checklist de publication d'un article (provisoire jusqu'à la passe 3)
1. Copier `docs/modele-article.html` vers `blog/<slug>.html` (français), `en/blog/<slug>.html` ou `nl/blog/<slug>.html`.
2. Renseigner : `lang`, `title`, `description`, `canonical`, `og:*`, JSON-LD (dates de publication et de mise à jour), chemin GoatCounter `BLOG-<slug>`, contenu. Retirer le `noindex` du gabarit.
3. Ajouter la carte en tête de l'index de la langue (pour le premier article : retirer aussi le message vide et le `noindex` de l'index).
4. Ajouter l'URL au `sitemap.xml` (avec les liens `hreflang` en cas de traduction).
5. Traduction : liens `hreflang` réciproques et ligne « Cet article existe aussi en : … » sur chaque version.
6. Relire : aucune promesse de santé plus forte que l'application, aucun témoignage sans accord, images avec `alt`.
7. Premier article seulement : afficher l'onglet Blog dans l'en-tête des pages.
8. Contrôle local, puis aperçu mobile ; après déploiement, inspection d'URL et aperçu de partage.

## Questions ouvertes
1. **Premier article** : pas encore prêt ; probablement une version FR et une version EN.
2. **Titres du mode d'emploi** : utilisés à la passe 2 ; à relire (voir « SEO »).
3. **Blog et GoatCounter** : suffixe de langue pour `BLOG-liste` et `BLOG-<slug>`, à décider à la passe 3.
4. **Bannière** : textes dans `site.js` (proposés, à relire).
5. **Compression des captures EN et NL** : à décider séparément.
6. **Index du blog en `noindex` à l'état vide** (prévu à la passe 3) : même réserve que pour les pages d'attente du guide (un `noindex` retiré plus tard peut ralentir l'indexation). À réexaminer à la passe 3 : ne pas publier l'index tant qu'il n'y a pas d'article est une alternative.

## Idées non réalisées
**Mémorisation du choix de langue** (piste du 2026-12-31) : rediriger `/` vers la langue explicitement choisie et mémorisée, en plus de la bannière (les robots n'ont pas de mémoire, donc pas de risque d'indexer la mauvaise page) ; Flux RSS ; page FAQ ; script local de génération des pages si la rédaction devient pénible ; domaine propre ; ajout du mot « pacing » au titre de l'accueil (à tester avec les données de la Search Console) ; langues supplémentaires.
