/* ══════════════════════════════════════════════════════════════
   vistas.js — Navegación por partes
   La página sigue siendo un solo documento. En pantalla se muestra una
   vista cada vez (inicio o una de las cuatro partes), marcada con
   data-parte en el HTML. Cualquier salto a una sección abre su parte.
   «Todo en una página» recupera la lectura seguida (y Ctrl+F completo).
   Sin este archivo, o al imprimir, se ve todo.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var ORDEN = ['inicio', 'i', 'ii', 'iii', 'iv'];
  var NOMBRES = { inicio: 'Inicio', i: 'Marco pedagógico', ii: 'Primeras etapas', iii: 'El fondo', iv: 'Llevar al aula' };
  var CLAVE = 'mr-vista';
  var cuerpo = document.body;
  var tituloBase = document.title;
  var todo = false;
  try { todo = localStorage.getItem(CLAVE) === 'todo'; } catch (e) { /* sin almacenamiento */ }

  function parteDe(nodo) {
    while (nodo && nodo.parentNode !== cuerpo) nodo = nodo.parentNode;
    return nodo && nodo.dataset ? nodo.dataset.parte || null : null;
  }

  /* Los bloques que otros módulos insertan (autocomprobación, mediación) heredan la parte del anterior. */
  function clasificar() {
    var pie = document.getElementById('partesPie');
    var final = document.querySelector('body > footer');
    if (!pie || !final) return;
    if (pie.nextElementSibling !== final) final.before(pie);
    var p = null;
    for (var n = cuerpo.firstElementChild; n && n !== pie; n = n.nextElementSibling) {
      if (n.dataset.parte) p = n.dataset.parte;
      else if (p && !/^(SCRIPT|STYLE|A)$/.test(n.tagName)) n.dataset.parte = p;
    }
  }

  function pintar(vista) {
    document.querySelectorAll('#partesNav a').forEach(function (a) {
      if (!todo && a.dataset.vista === vista) {
        a.setAttribute('aria-current', 'page');
        a.parentNode.scrollLeft = a.offsetLeft - 70;
      }
      else a.removeAttribute('aria-current');
    });
    var boton = document.getElementById('vistaTodo');
    boton.setAttribute('aria-pressed', todo ? 'true' : 'false');
    var n = ORDEN.indexOf(vista);
    [['partePrevia', n - 1, 'Anterior: '], ['parteSiguiente', n + 1, 'Siguiente: ']].forEach(function (d) {
      var a = document.getElementById(d[0]), v = ORDEN[d[1]];
      a.hidden = !v;
      if (!v) return;
      a.href = v === 'inicio' ? '#portada' : '#parte-' + v;
      a.querySelector('span').textContent = d[2];
      a.querySelector('b').textContent = NOMBRES[v];
    });
    document.title = todo || vista === 'inicio' ? tituloBase : NOMBRES[vista] + ' · ' + tituloBase;
  }

  function mostrar(vista) {
    if (ORDEN.indexOf(vista) < 0) return false;
    var antes = cuerpo.dataset.vista;
    if (todo) { cuerpo.dataset.vista = 'todo'; pintar(vista); return antes !== 'todo'; }
    if (antes === vista) return false;
    cuerpo.dataset.vista = vista;
    pintar(vista);
    /* Los gráficos y las barras fijas miden su hueco cuando la parte ya es visible. */
    window.dispatchEvent(new Event('resize'));
    window.dispatchEvent(new Event('scroll'));
    return true;
  }

  function mostrarPara(nodo) {
    var p = parteDe(nodo);
    return p ? mostrar(p) : false;
  }

  function destinoDeHash() {
    var id = location.hash.slice(1);
    try { id = decodeURIComponent(id); } catch (e) { /* se usa tal cual */ }
    return id ? document.getElementById(id) : null;
  }

  /* 1. Todo desplazamiento por código hacia una sección abre antes su parte. */
  var original = Element.prototype.scrollIntoView;
  Element.prototype.scrollIntoView = function () {
    mostrarPara(this);
    return original.apply(this, arguments);
  };

  /* 2. Enlaces internos, antes de que el navegador salte. */
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href^="#"]');
    if (a && a.getAttribute('href').length > 1) {
      mostrarPara(document.getElementById(a.getAttribute('href').slice(1)));
      return;
    }
    if (e.target.closest && e.target.closest('[data-action="toggleCompact"]')) mostrar('iii');
  }, true);

  /* 3. Atrás y adelante del navegador. */
  window.addEventListener('popstate', function () {
    var d = destinoDeHash();
    if (d) { if (mostrarPara(d)) original.call(d, { behavior: 'instant', block: 'start' }); }
    else if (!location.hash && mostrar('inicio')) window.scrollTo({ top: 0, behavior: 'instant' });
  });

  function iniciar() {
    clasificar();
    new MutationObserver(clasificar).observe(cuerpo, { childList: true });
    document.getElementById('partesNav').hidden = false;
    document.getElementById('partesPie').hidden = false;
    document.getElementById('vistaTodo').addEventListener('click', function () {
      /* Se conserva la sección que se está leyendo. */
      var visible = Array.prototype.find.call(document.querySelectorAll('body > [data-parte]'), function (n) {
        return n.getClientRects().length && n.getBoundingClientRect().bottom > 120;
      });
      var y = visible ? visible.getBoundingClientRect().top : 0;
      var vista = parteDe(visible) || 'inicio';
      todo = !todo;
      try { if (todo) localStorage.setItem(CLAVE, 'todo'); else localStorage.removeItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
      mostrar(vista);
      if (visible) window.scrollBy({ top: visible.getBoundingClientRect().top - y, behavior: 'instant' });
      window.dispatchEvent(new Event('resize'));
    });

    var d = destinoDeHash();
    var enlaceCronologia = new URLSearchParams(location.search).has('timeline');
    mostrar(enlaceCronologia ? 'iii' : (parteDe(d) || 'inicio'));
    if (d && !todo) {
      var ir = function () { original.call(d, { behavior: 'instant', block: 'start' }); };
      ir();
      var esperas = [200, 700].map(function (ms) { return setTimeout(ir, ms); });
      ['wheel', 'touchstart', 'keydown', 'pointerdown', 'popstate'].forEach(function (n) {
        window.addEventListener(n, function () { esperas.forEach(clearTimeout); }, { once: true, passive: true });
      });
    }
  }

  window.vistas = { mostrar: mostrar, mostrarPara: mostrarPara };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
