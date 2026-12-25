/* jardin-proyeccion.js — Estampas a pantalla completa, una por paso.
   Teclado: flechas, espacio, AvPág/RePág (mandos de presentación), Inicio, Fin y Escape.
   Se abre también con jardin-de-tinta.html#proyectar */
(function () {
  'use strict';
  var d = document.getElementById('proyeccion');
  if (!d || !d.showModal) return;
  var pasos = [].slice.call(d.querySelectorAll('.py-paso'));
  var cuenta = d.querySelector('.py-cuenta');
  var antes = d.querySelector('[data-py="antes"]'), luego = d.querySelector('[data-py="luego"]');
  var n = 0, origen = null;

  // Ninguna imagen pasa de su tamaño real en píxeles de pantalla.
  function nitidez() {
    var dpr = window.devicePixelRatio || 1;
    d.querySelectorAll('img').forEach(function (i) {
      i.style.maxWidth = 'min(100%, ' + Math.floor(i.getAttribute('width') / dpr) + 'px)';
    });
  }
  function ir(k) {
    n = Math.max(0, Math.min(pasos.length - 1, k));
    pasos.forEach(function (p, i) { p.hidden = i !== n; });
    cuenta.textContent = (n + 1) + ' de ' + pasos.length;
    antes.disabled = n === 0; luego.disabled = n === pasos.length - 1;
    if (document.activeElement === document.body || !d.contains(document.activeElement)) (n ? antes : luego).focus();
    var sig = pasos[n + 1] && pasos[n + 1].querySelector('img');
    if (sig) sig.loading = 'eager';
    d.scrollTop = 0;
  }
  function abrir(e) {
    origen = e ? e.currentTarget : null;
    nitidez(); d.showModal(); ir(0); luego.focus();
    if (d.requestFullscreen && e) d.requestFullscreen().catch(function () {});
  }
  document.querySelectorAll('[data-proyectar]').forEach(function (b) { b.addEventListener('click', abrir); });
  d.addEventListener('click', function (e) {
    var b = e.target.closest('[data-py]'); if (!b) return;
    if (b.dataset.py === 'salir') d.close(); else ir(n + (b.dataset.py === 'luego' ? 1 : -1));
  });
  d.addEventListener('keydown', function (e) {
    var k = e.key, enBoton = e.target.tagName === 'BUTTON';
    if (k === 'ArrowRight' || k === 'ArrowDown' || k === 'PageDown' || (k === ' ' && !enBoton)) ir(n + 1);
    else if (k === 'ArrowLeft' || k === 'ArrowUp' || k === 'PageUp') ir(n - 1);
    else if (k === 'Home') ir(0);
    else if (k === 'End') ir(pasos.length - 1);
    else return;
    e.preventDefault();
  });
  d.addEventListener('close', function () {
    if (document.fullscreenElement) document.exitFullscreen().catch(function () {});
    if (origen) origen.focus();
  });
  document.addEventListener('fullscreenchange', function () {
    if (!document.fullscreenElement && d.open) d.close();
  });
  window.addEventListener('resize', nitidez);
  if (location.hash === '#proyectar') abrir();
})();
