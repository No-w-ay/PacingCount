/* Script commun du site : sélecteur de langue et bannière de suggestion.
   Pas de redirection automatique : seule la page équivalente est proposée.
   Seul un choix explicite (sélecteur ou lien de la bannière) est mémorisé. */
(function () {
    'use strict';

    var KEY_CHOICE = 'pacingcount_lang_choice';
    var KEY_DISMISSED = 'pacingcount_lang_banner_dismissed';
    var SUPPORTED = ['fr', 'en', 'nl'];
    var DEFAULT_LANG = 'en'; // langue proposée si le navigateur n'en demande aucune de gérée (x-default du sitemap)

    // Textes de la bannière, dans la langue proposée
    var TEXTS = {
        fr: { msg: 'Cette page est aussi disponible en français.', link: 'Voir en français', close: 'Fermer' },
        en: { msg: 'This page is also available in English.', link: 'View in English', close: 'Close' },
        nl: { msg: 'Deze pagina is ook beschikbaar in het Nederlands.', link: 'Bekijk in het Nederlands', close: 'Sluiten' }
    };

    function read(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }
    function write(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* stockage indisponible : on continue sans */ }
    }

    // Ancienne clé de l'ancien site (langue détectée, pas un vrai choix) : nettoyage
    try { localStorage.removeItem('pacingcount_lang'); } catch (e) { }

    var select = document.getElementById('langSelect');
    if (!select) return;

    // Option de la page courante (le navigateur peut restaurer une autre valeur au retour arrière)
    var own = select.querySelector('option[selected]');
    function syncSelect() { if (own) select.value = own.value; }
    syncSelect();
    window.addEventListener('pageshow', syncSelect);

    select.addEventListener('change', function () {
        var opt = select.options[select.selectedIndex];
        write(KEY_CHOICE, opt.lang);
        window.location.assign(opt.value);
    });

    // ---- Bannière de suggestion
    var pageLang = document.documentElement.lang;
    if (read(KEY_CHOICE) || read(KEY_DISMISSED)) return;

    // Première langue préférée du navigateur que le site propose ; à défaut, l'anglais
    var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
        .map(function (l) { return String(l).toLowerCase().split('-')[0]; });
    var target = DEFAULT_LANG;
    for (var i = 0; i < prefs.length; i++) {
        if (SUPPORTED.indexOf(prefs[i]) !== -1) { target = prefs[i]; break; }
    }
    if (target === pageLang) return;

    var targetUrl = null;
    for (var j = 0; j < select.options.length; j++) {
        if (select.options[j].lang === target) targetUrl = select.options[j].value;
    }
    if (!targetUrl) return;

    function svgEl(tag, attrs) {
        var e = document.createElementNS('http://www.w3.org/2000/svg', tag);
        for (var k in attrs) e.setAttribute(k, attrs[k]);
        return e;
    }
    function globe() {
        var svg = svgEl('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', 'stroke-width': '1.9',
            'stroke-linecap': 'round', 'stroke-linejoin': 'round', 'aria-hidden': 'true' });
        svg.appendChild(svgEl('circle', { cx: '12', cy: '12', r: '9.5' }));
        svg.appendChild(svgEl('path', { d: 'M2.5 12h19' }));
        svg.appendChild(svgEl('path', { d: 'M12 2.5c2.6 2.6 4 5.8 4 9.5s-1.4 6.9-4 9.5c-2.6-2.6-4-5.8-4-9.5s1.4-6.9 4-9.5z' }));
        return svg;
    }

    var t = TEXTS[target];
    var bar = document.createElement('div');
    bar.className = 'lang-banner';
    bar.lang = target;
    bar.setAttribute('role', 'note');

    var inner = document.createElement('div');
    inner.className = 'lang-banner-inner';

    var msg = document.createElement('p');
    msg.className = 'lang-banner-text';
    msg.appendChild(document.createTextNode(t.msg + ' '));

    var link = document.createElement('a');
    link.href = targetUrl;
    link.appendChild(globe());
    link.appendChild(document.createTextNode(t.link));
    link.addEventListener('click', function () { write(KEY_CHOICE, target); });

    var close = document.createElement('button');
    close.type = 'button';
    close.textContent = '\u00d7';
    close.setAttribute('aria-label', t.close);
    close.addEventListener('click', function () {
        write(KEY_DISMISSED, '1');
        bar.remove();
    });

    msg.appendChild(link);
    inner.appendChild(msg);
    inner.appendChild(close);
    bar.appendChild(inner);
    document.body.insertBefore(bar, document.body.firstChild);
})();
