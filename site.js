/* Script commun du site : sélecteur de langue et bannière de suggestion.
   Pas de redirection automatique : seule la page équivalente est proposée.
   Seul un choix explicite (sélecteur ou lien de la bannière) est mémorisé. */
(function () {
    'use strict';

    var KEY_CHOICE = 'pacingcount_lang_choice';
    var KEY_DISMISSED = 'pacingcount_lang_banner_dismissed';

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

    var prefs = (navigator.languages && navigator.languages.length ? navigator.languages : [navigator.language || ''])
        .map(function (l) { return String(l).toLowerCase().split('-')[0]; });
    if (prefs.indexOf(pageLang) !== -1) return; // le navigateur connaît déjà la langue de la page

    var target = null;
    for (var i = 0; i < prefs.length; i++) {
        if (TEXTS[prefs[i]] && prefs[i] !== pageLang) { target = prefs[i]; break; }
    }
    if (!target) return;

    var targetUrl = null;
    for (var j = 0; j < select.options.length; j++) {
        if (select.options[j].lang === target) targetUrl = select.options[j].value;
    }
    if (!targetUrl) return;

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
    link.textContent = t.link;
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
