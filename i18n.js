(function () {
  var STORAGE_KEY = 'lang';
  var SUPPORTED = ['en', 'es'];

  // Direcciones: en el sitio publicado el inglés va sin nada (martina.com.ar/lutz) y el
  // español lleva /es adelante (martina.com.ar/es/lutz). Las páginas de la carpeta es/ sólo
  // cargan la original (ver es-loader.js). Fuera del dominio (abriendo los archivos en la
  // compu, por ejemplo) no hay direcciones cortas: ahí se sigue usando ?lang=.
  var PRETTY = /(^|\.)martina\.com\.ar$/.test(window.location.hostname);

  function isEsPath(path) { return /^\/es(\/|$)/.test(path); }

  function prettyPath(path, lang) {
    var page = path.replace(/^\/es(?=\/|$)/, '').replace(/^\//, '').replace(/\.html?$/i, '')
      .replace(/-mobile$/, ''); // en el celu se llega a la versión -mobile sola, no hace falta mostrarlo
    if (page === 'index') page = '';
    if (lang === 'es') return page ? '/es/' + page : '/es';
    return '/' + page;
  }

  function getUrlLang() {
    var v = new URLSearchParams(window.location.search).get('lang');
    if (SUPPORTED.indexOf(v) !== -1) return v; // links viejos con ?lang=
    return PRETTY && isEsPath(window.location.pathname) ? 'es' : null;
  }

  function getLang() {
    var urlLang = getUrlLang();
    if (urlLang) return urlLang;
    // sin /es es inglés; la excepción es un link viejo (?lang=es) que en el celu redirigió a -mobile
    if (PRETTY) return /-mobile/.test(window.location.pathname) && /[?&]lang=es/.test(document.referrer) ? 'es' : 'en';
    var saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) {}
    return SUPPORTED.indexOf(saved) !== -1 ? saved : 'en';
  }

  // al pasar de /lutz a /es/lutz cambia la "carpeta": se fijan antes las rutas relativas
  // para que las imágenes que todavía no cargaron no se rompan
  function pinRelativeUrls() {
    var els = document.querySelectorAll('img[src], source[src], video[src], a[href]');
    for (var i = 0; i < els.length; i++) {
      var attr = els[i].hasAttribute('src') ? 'src' : 'href';
      var raw = els[i].getAttribute(attr);
      if (!raw || /^(#|\/|[a-z][a-z0-9+.-]*:)/i.test(raw)) continue;
      els[i].setAttribute(attr, new URL(raw, window.location.href).pathname + (raw.match(/[?#].*$/) || [''])[0]);
    }
  }

  // Keeps the address bar itself consistent with the active language, so a
  // copied link always reopens in the language it was copied from.
  function syncUrl(lang) {
    var url = new URL(window.location.href);
    if (PRETTY) {
      url.searchParams.delete('lang');
      url.pathname = prettyPath(url.pathname, lang);
    } else {
      url.searchParams.set('lang', lang);
    }
    if (url.href === window.location.href) return;
    try { window.history.replaceState(window.history.state, '', url); } catch (e) {}
  }

  // Same-site page links carry the current language, so navigation stays in it.
  function propagateLangToLinks(lang) {
    var anchors = document.querySelectorAll('a[href]');
    for (var i = 0; i < anchors.length; i++) {
      var raw = anchors[i].getAttribute('href');
      if (!raw || raw.charAt(0) === '#') continue;
      var url;
      try { url = new URL(raw, window.location.href); } catch (e) { continue; }
      if (url.origin !== window.location.origin) continue;
      if (PRETTY) {
        if (/\.[a-z0-9]+$/i.test(url.pathname) && !/\.html?$/i.test(url.pathname)) continue; // assets
        url.searchParams.delete('lang');
        url.pathname = prettyPath(url.pathname, lang);
      } else {
        if (!/\.html?$/i.test(url.pathname)) continue;
        url.searchParams.set('lang', lang);
      }
      anchors[i].setAttribute('href', url.pathname + url.search + url.hash);
    }
  }

  function injectStyles() {
    var style = document.createElement('style');
    style.textContent = [
      '.lang-switch {',
      '  position: fixed;',
      '  top: 20px;',
      '  right: 20px;',
      '  z-index: 1000;',
      '  display: flex;',
      '  gap: 2px;',
      '  padding: 4px;',
      '  background: #F9F0E8;',
      '  border-radius: 100px;',
      '  font-family: "Karla", sans-serif;',
      '}',
      '.lang-switch button {',
      '  border: none;',
      '  background: transparent;',
      '  cursor: pointer;',
      '  font-family: inherit;',
      '  font-size: 12px;',
      '  font-weight: 700;',
      '  letter-spacing: 0.03em;',
      '  padding: 6px 14px;',
      '  border-radius: 100px;',
      '  color: #8A7A63;',
      '  transition: background 0.2s, color 0.2s, box-shadow 0.2s;',
      '}',
      '.lang-switch button.active {',
      '  background: #fff;',
      '  color: #000;',
      '  box-shadow: 0 1px 4px rgba(0,0,0,0.12);',
      '}',
      '@media (max-width: 700px) {',
      '  .lang-switch { top: 14px; right: 14px; }',
      '  .lang-switch button { padding: 5px 11px; font-size: 11px; }',
      '}'
    ].join('\n');
    document.head.appendChild(style);
  }

  function wireSwitcherButtons(el) {
    var buttons = el.querySelectorAll('button[data-lang]');
    for (var i = 0; i < buttons.length; i++) {
      buttons[i].addEventListener('click', (function (btn) {
        return function () { setLang(btn.getAttribute('data-lang')); };
      })(buttons[i]));
    }
  }

  // Pages can hand-place their own `.lang-switch` markup (e.g. embedded in a
  // custom topbar) instead of getting the default fixed floating pill — if
  // one already exists in the DOM, wire it up in place rather than injecting
  // a second one.
  function injectSwitcher() {
    // Puede haber más de uno (la home tiene el de la topbar y el del menú): se cablean todos.
    var existing = document.querySelectorAll('.lang-switch');
    if (existing.length) {
      for (var i = 0; i < existing.length; i++) wireSwitcherButtons(existing[i]);
      return;
    }
    var el = document.createElement('div');
    el.className = 'lang-switch';
    el.setAttribute('role', 'group');
    el.setAttribute('aria-label', 'Language');
    el.innerHTML = '<button type="button" data-lang="es">ES</button><button type="button" data-lang="en">EN</button>';
    document.body.appendChild(el);
    wireSwitcherButtons(el);
  }

  function applyLang(lang) {
    var dict = window.I18N && window.I18N[lang];
    if (!dict) return;
    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i++) {
      var key = nodes[i].getAttribute('data-i18n');
      if (dict[key] !== undefined) nodes[i].innerHTML = dict[key];
    }
    document.documentElement.lang = lang;
    var buttons = document.querySelectorAll('.lang-switch button');
    for (var j = 0; j < buttons.length; j++) {
      var isActive = buttons[j].getAttribute('data-lang') === lang;
      buttons[j].classList.toggle('active', isActive);
      buttons[j].setAttribute('aria-pressed', isActive);
    }
    if (PRETTY) pinRelativeUrls();
    propagateLangToLinks(lang);
    syncUrl(lang);
    // lets pages react to a language change (e.g. re-run a masonry layout
    // when translated text wraps to a different number of lines).
    document.dispatchEvent(new CustomEvent('i18n:changed', { detail: { lang: lang } }));
  }

  function setLang(lang) {
    try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) {}
    applyLang(lang);
  }

  document.addEventListener('DOMContentLoaded', function () {
    if (!document.querySelector('.lang-switch')) injectStyles();
    injectSwitcher();
    // setLang (not applyLang) so a language arriving via ?lang= in a shared
    // link also gets remembered for this visitor's later, param-less visits.
    setLang(getLang());
  });

  window.setLang = setLang;
})();
