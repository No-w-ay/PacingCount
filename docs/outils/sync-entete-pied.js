#!/usr/bin/env node
/*
 * sync-entete-pied.js — réécrit l'en-tête (onglets + sélecteur de langue) et le pied de page
 * de toutes les pages du site « home » à partir d'une seule source : ce fichier.
 *
 * Usage (depuis la racine du dépôt) :
 *   node docs/outils/sync-entete-pied.js           écrit les pages modifiées
 *   node docs/outils/sync-entete-pied.js --check   n'écrit rien ; code de sortie 1 s'il y a des différences
 *
 * Ce que l'outil touche : UNIQUEMENT ce qui se trouve entre les marqueurs
 *   <!-- SITE:HEADER:BEGIN ... --> … <!-- SITE:HEADER:END -->
 *   <!-- SITE:FOOTER:BEGIN ... --> … <!-- SITE:FOOTER:END -->
 * Le reste des pages n'est jamais modifié. Les fins de ligne de chaque fichier (CRLF ou LF) sont conservées.
 *
 * Quand l'utiliser : changement d'un libellé d'onglet, d'un texte de pied de page, de l'année,
 * ajout d'une page ou d'un onglet (ex. Blog : ajouter l'onglet dans NAV et les pages dans PAGES).
 * Après une modification de cet outil : lancer l'outil, puis `git diff` pour relire ce qui change.
 *
 * Texte juridique du pied de page (avertissement, liens, GoatCounter) : ne le modifier que sur
 * décision explicite ; voir docs/maintenance-landing.md.
 *
 * État et dernière utilisation (à mettre à jour à chaque usage) :
 *   Dernière utilisation : 2027-01-02 (patch A : outil créé ; relancé sur les 6 pages, résultat identique à l'existant).
 *   État : en phase avec les pages du dépôt.
 */
'use strict';
const fs = require('fs');
const path = require('path');

const ROOT = path.resolve(__dirname, '..', '..');
const CHECK = process.argv.includes('--check');

// Années du « © » : première publication – année de dernière mise à jour (à actualiser chaque janvier).
const COPYRIGHT_YEARS = '2026&ndash;2027';

const LANGS = ['fr', 'en', 'nl'];

// Pages gérées : chemin, langue, onglet actif (clé de NAV).
const PAGES = [
  { file: 'index.html',          lang: 'fr', current: 'home' },
  { file: 'en/index.html',       lang: 'en', current: 'home' },
  { file: 'nl/index.html',       lang: 'nl', current: 'home' },
  { file: 'guide/index.html',    lang: 'fr', current: 'guide' },
  { file: 'en/guide/index.html', lang: 'en', current: 'guide' },
  { file: 'nl/guide/index.html', lang: 'nl', current: 'guide' },
];

// Onglets, dans l'ordre d'affichage : URL par langue + libellé par langue.
// L'icône maison n'existe que pour l'onglet « home ». Le sélecteur de langue renvoie
// vers la page équivalente du même onglet.
const NAV = [
  { key: 'home',  url: { fr: '/', en: '/en/', nl: '/nl/' },
    label: { fr: 'Accueil', en: 'Home', nl: 'Home' }, icon: true },
  { key: 'guide', url: { fr: '/guide/', en: '/en/guide/', nl: '/nl/guide/' },
    label: { fr: "Mode d'emploi", en: 'User guide', nl: 'Handleiding' } },
];

const NAV_LABEL = { fr: 'Navigation principale', en: 'Main navigation', nl: 'Hoofdnavigatie' };
const SELECT_LABEL = { fr: 'Langue', en: 'Language', nl: 'Taal' };

const HOUSE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" ' +
  'stroke-linejoin="round" aria-hidden="true"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/>' +
  '<path d="M10 19.5v-5h4v5"/></svg>';

const LEGAL_URL = 'https://raw.githubusercontent.com/No-w-ay/PacingCount/main/legal.txt';
const LICENSE_URL = 'https://raw.githubusercontent.com/No-w-ay/PacingCount/main/LICENSE';

const FOOTER_TEXT = {
  fr: {
    disclaimer: 'PacingCount est un outil informatif, pas un dispositif médical : il ne remplace pas un avis médical.',
    terms: "Conditions d'utilisation, politique de confidentialité", and: 'et', licence: 'licence',
    ofApp: "de l'application.",
    goat: 'Ce site utilise GoatCounter (statistiques de visites et de clics, sans cookie).',
  },
  en: {
    disclaimer: 'PacingCount is an informational tool, not a medical device: it does not replace medical advice.',
    terms: 'Terms of use, privacy policy', and: 'and', licence: 'license',
    ofApp: 'of the application.',
    goat: 'This site uses GoatCounter (visit and click statistics, no cookies).',
  },
  nl: {
    disclaimer: 'PacingCount is een informatief hulpmiddel, geen medisch hulpmiddel: het vervangt geen medisch advies.',
    terms: 'Gebruiksvoorwaarden, privacybeleid', and: 'en', licence: 'licentie',
    ofApp: 'van de applicatie.',
    goat: 'Deze site gebruikt GoatCounter (statistieken over bezoeken en klikken, zonder cookies).',
  },
};

function header(lang, current) {
  const tab = NAV.find(t => t.key === current);
  const options = LANGS.map(l =>
    `                <option value="${tab.url[l]}" lang="${l}"${l === lang ? ' selected' : ''}>${l.toUpperCase()}</option>`
  ).join('\n');
  const links = LANGS.map(l =>
    `<a href="${tab.url[l]}" lang="${l}" hreflang="${l}"${l === lang ? ' aria-current="true"' : ''}>${l.toUpperCase()}</a>`
  ).join(' ');
  const tabs = NAV.map(t =>
    `            <a href="${t.url[lang]}"${t.key === current ? ' aria-current="page"' : ''}>` +
    `${t.icon ? HOUSE : ''}<span>${t.label[lang]}</span></a>`
  ).join('\n');
  return `    <!-- SITE:HEADER:BEGIN (même structure sur toutes les pages ; changent : langue, liens, onglet actif, option choisie) -->
    <header>
        <a class="brand" href="${NAV[0].url[lang]}">
            <img src="/icon-192.png" alt="PacingCount Logo" onerror="this.style.background='#3b82f6'">
            <span translate="no">PacingCount</span>
        </a>
        <nav class="site-nav" aria-label="${NAV_LABEL[lang]}">
${tabs}
        </nav>
        <div class="lang-switcher">
            <select id="langSelect" aria-label="${SELECT_LABEL[lang]}" autocomplete="off">
${options}
            </select>
            <noscript><span class="lang-links">${links}</span></noscript>
        </div>
    </header>
    <!-- SITE:HEADER:END -->`;
}

function footer(lang) {
  const t = FOOTER_TEXT[lang];
  const link = (url, text) =>
    `<a href="${url}" target="_blank" rel="noopener" style="color: inherit; text-decoration: underline;">${text}</a>`;
  return `    <!-- SITE:FOOTER:BEGIN (texte dans la langue de la page) -->
    <footer>
        <p style="color: var(--text-muted);">
            ${t.disclaimer}<br>
                ${link(LEGAL_URL, t.terms)} ${t.and} ${link(LICENSE_URL, t.licence)} ${t.ofApp}
        </p>
        <p style="margin-top: 16px;">
            ${t.goat}<br>
            PacingCount &copy; No-w-ay ${COPYRIGHT_YEARS}
        </p>
    </footer>
    <!-- SITE:FOOTER:END -->`;
}

const HEADER_RE = / {4}<!-- SITE:HEADER:BEGIN[\s\S]*?<!-- SITE:HEADER:END -->/g;
const FOOTER_RE = / {4}<!-- SITE:FOOTER:BEGIN[\s\S]*?<!-- SITE:FOOTER:END -->/g;

function replaceOnce(text, re, replacement, file, name) {
  const found = text.match(re) || [];
  if (found.length !== 1) throw new Error(`${file} : ${found.length} bloc(s) ${name} trouvé(s), 1 attendu`);
  return text.replace(re, () => replacement);
}

let changed = 0;
for (const page of PAGES) {
  const full = path.join(ROOT, page.file);
  const raw = fs.readFileSync(full, 'utf8');
  const crlf = raw.includes('\r\n');
  let text = raw.replace(/\r\n/g, '\n');
  text = replaceOnce(text, HEADER_RE, header(page.lang, page.current), page.file, 'HEADER');
  text = replaceOnce(text, FOOTER_RE, footer(page.lang), page.file, 'FOOTER');
  const out = crlf ? text.replace(/\n/g, '\r\n') : text;
  if (out !== raw) {
    changed++;
    console.log((CHECK ? 'DIFFÉRENT : ' : 'mis à jour : ') + page.file);
    if (!CHECK) fs.writeFileSync(full, out, 'utf8');
  }
}
console.log(changed === 0 ? `Toutes les pages (${PAGES.length}) sont déjà à jour.` :
  `${changed} page(s) ${CHECK ? 'à mettre à jour' : 'mise(s) à jour'} sur ${PAGES.length}.`);
process.exit(CHECK && changed ? 1 : 0);
