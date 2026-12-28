/* Footer único del sitio: se cambia acá y cambia en todas las páginas.
   Uso: <div class="site-footer" role="contentinfo"></div> + <script src="footer.js"></script> */
(function () {
  var MAIL = 'hello@martina.com.ar';
  var CV = new URL('assets/martina-hirschler-cv.pdf', document.currentScript.src).href;
  var LINKEDIN = 'https://www.linkedin.com/in/heymartina';
  var TXT = {
    en: { cv: 'Download CV', copy: 'Copy ' + MAIL, done: MAIL + ' copied to your clipboard' },
    es: { cv: 'Descargar CV', copy: 'Copiar ' + MAIL, done: MAIL + ' se copió al portapapeles' }
  };
  var root = document.querySelector('.site-footer');
  if (!root) return;

  var css = document.createElement('style');
  css.textContent =
    '.site-footer{background:#EE6D3B;color:#000;display:flex;align-items:center;justify-content:flex-end;gap:0 24px;padding:26px 40px;font:500 13px/1.3 Karla,sans-serif;letter-spacing:0;position:relative}' +
    '.site-footer a,.site-footer button{display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0;border:0;background:none;color:inherit;font:inherit;letter-spacing:inherit;text-decoration:none;cursor:pointer}' +
    '.site-footer a:hover,.site-footer button:hover{text-decoration:underline;text-decoration-thickness:1.5px;text-underline-offset:5px}' +
    '.site-footer :focus-visible{outline:2px solid #000;outline-offset:4px}' +
    '.site-toast{position:fixed;left:50%;bottom:28px;z-index:300;background:#fff;color:#000;font:700 16px Karla,sans-serif;padding:14px 24px;border-radius:100px;box-shadow:0 6px 24px rgba(0,0,0,.22);opacity:0;visibility:hidden;transform:translate(-50%,16px);transition:opacity .25s,transform .25s,visibility 0s .25s;white-space:nowrap}' +
    '.site-toast.on{opacity:1;visibility:visible;transform:translate(-50%,0);transition-delay:0s}' +
    '@media(max-width:700px){.site-toast{bottom:64px;font-size:14px;padding:12px 18px}.site-footer{justify-content:flex-start;padding:22px 20px 34px}.site-footer a,.site-footer button{min-height:44px}}';
  document.head.appendChild(css);

  function icon(d) {
    return '<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + d + '</svg>';
  }
  root.innerHTML =
    '<button type="button">Email' + icon('<rect x="8" y="8" width="12" height="12" rx="1.5"/><path d="M16 8V5.5A1.5 1.5 0 0014.5 4h-9A1.5 1.5 0 004 5.5v9A1.5 1.5 0 005.5 16H8"/>') + '</button>' +
    '<a href="' + CV + '" download><span></span>' + icon('<path d="M12 4v11M7.5 11l4.5 4.5 4.5-4.5M4 20h16"/>') + '</a>' +
    '<a href="' + LINKEDIN + '" target="_blank" rel="noopener">LinkedIn' + icon('<path d="M7 17L17 7M8 7h9v9"/>') + '</a>';
  var toast = document.createElement('div');
  toast.className = 'site-toast';
  toast.setAttribute('role', 'status');
  document.body.appendChild(toast);

  var btn = root.querySelector('button'), timer;
  function t() { return TXT[document.documentElement.lang] || TXT.en; }
  function paint() { root.querySelector('a span').textContent = t().cv; btn.setAttribute('aria-label', t().copy); }
  function show(m) { toast.textContent = m; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(function () { toast.classList.remove('on'); }, 2600); }
  btn.addEventListener('click', function () {
    var p = navigator.clipboard ? navigator.clipboard.writeText(MAIL) : Promise.reject();
    p.then(function () { show(t().done); }, function () {
      var a = document.createElement('textarea'), ok = false;
      a.value = MAIL; a.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(a); a.select();
      try { ok = document.execCommand('copy'); } catch (e) {}
      a.remove(); btn.focus(); show(ok ? t().done : MAIL);
    });
  });
  document.addEventListener('i18n:changed', paint);
  paint();
})();
