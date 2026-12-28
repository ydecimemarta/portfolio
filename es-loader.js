/* Versión en español de cada página: es/lutz.html carga lutz.html y la muestra en /es/lutz.
   No hay que tocar nada acá al editar una página: siempre se usa el archivo original.
   Página nueva: copiar cualquier archivo de es/ con el mismo nombre que la página. */
(function () {
  var page = location.pathname.replace(/^\/es\/?/, '').replace(/\.html$/, '') || 'index';
  fetch('/' + page + '.html').then(function (r) {
    if (!r.ok) throw new Error(r.status);
    return r.text();
  }).then(function (html) {
    html = html
      .replace(/(\s(?:src|href|poster)=")(?!"|#|\/|[a-z][a-z0-9+.-]*:)/gi, '$1/')
      .replace(/(url\(\s*['"]?)assets\//g, '$1/assets/')
      .replace(/location\.replace\('([\w-]+)\.html'\)/g, "location.replace('/es/$1')");
    document.open();
    document.write(html);
    document.close();
  }).catch(function () { location.replace('/' + (page === 'index' ? '' : page) + '?lang=es'); });
})();
