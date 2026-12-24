/* ══════════════════════════════════════════════════════════════
   navegacion.js — Barra inferior en móvil y menú de herramientas
   · En pantallas estrechas, la barra (#barraMovil, en el HTML) sustituye
     a los dos botones flotantes.
   · En todas, las herramientas se muestran con nombre y por grupos,
     en lugar de una columna de símbolos.
   Reutiliza los botones de #fabItems: no cambia lo que hace cada uno.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* clave: data-action o id del botón → [nombre, trazo del icono (24 × 24)] */
  var HERRAMIENTAS = {
    openGuia: ['Crear guía didáctica', 'M5 3h10l4 4v14H5zM14 3v5h5M8 12h8M8 16h6'],
    openSec: ['Crear secuencia didáctica', 'M4 5h5v5H4zM15 14h5v5h-5zM9 7.5h5a3 3 0 0 1 3 3V14'],
    openMapa: ['Mapa de títulos', 'M6 6m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M18 8m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M10 18m-2.5 0a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0M8.5 6.5l7 1M7 8.3l2.2 7.3M16.4 10l-4.8 6.2'],
    andlFabBtn: ['Andamiaje de lectura', 'M4 21V7M20 21V7M4 10h16M4 16h16M8 10l8 6M9 3h6v4H9z'],
    openPanelDocente: ['Panel docente', 'M4 20l1-4L16 5l3 3L8 19zM14 7l3 3'],
    toggleModoAula: ['Modo aula', 'M3 4h18v11H3zM8 20h8M12 15v5M7 11l3-3 2 2 4-3'],
    toggleProyeccion: ['Proyectar en pantalla', 'M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5'],
    openAlumno: ['Modo alumno', 'M12 8m-4 0a4 4 0 1 0 8 0 4 4 0 1 0-8 0M4 21c0-5 3-7 8-7s8 2 8 7'],
    openExpo: ['¿Qué título quieres leer?', 'M4 4h16v12h-9l-5 4v-4H4zM8 9h8M8 12h5'],
    toggleEraDiscovery: ['Cronología era por era', 'M3 12h18M6 9v6M12 7v10M18 9v6'],
    modoLecturaBtn: ['Lectura accesible', 'M3 19l5-13 5 13M4.8 14.5h6.4M20.5 19v-7M20.5 15.5m-3.5 0a3.5 3.5 0 1 0 7 0 3.5 3.5 0 1 0-7 0'],
    prefFabBtn: ['Accesibilidad', 'M12 4.5m-1.8 0a1.8 1.8 0 1 0 3.6 0 1.8 1.8 0 1 0-3.6 0M4 8.5l8 1.5 8-1.5M12 10v4.5L8 21M12 14.5L16 21'],
    toggleCompact: ['Cronología: solo títulos', 'M4 6h16M4 12h16M4 18h10'],
    openRanking: ['Títulos consultados', 'M5 20v-7M12 20V5M19 20v-10M3 20h18'],
    printAll: ['Imprimir', 'M7 9V3h10v6M7 17H4V9h16v8h-3M7 14h10v7H7z']
  };
  var GRUPOS = [
    ['Preparar', ['openGuia', 'openSec', 'andlFabBtn', 'openMapa', 'openPanelDocente']],
    ['En el aula', ['toggleModoAula', 'toggleProyeccion', 'openAlumno', 'openExpo', 'toggleEraDiscovery']],
    ['Esta página', ['prefFabBtn', 'modoLecturaBtn', 'toggleCompact', 'openRanking', 'printAll']]
  ];
  var IR_A = [
    ['Marco pedagógico', 'parte-i'], ['Primeras etapas', 'parte-ii'], ['El fondo', 'parte-iii'],
    ['Llevar al aula', 'parte-iv'], ['Currículo', 'curriculo'], ['Glosario', 'glosario'],
    ['Universidad', 'universidad'], ['Recursos', 'recursos']
  ];

  var menu, interruptor, barra, mas, quienAbrio;

  function nodo(etiqueta, clase, texto) {
    var n = document.createElement(etiqueta);
    if (clase) n.className = clase;
    if (texto) n.textContent = texto;
    return n;
  }

  function ordenar() {
    if (!menu.querySelector('.menu-grupo')) {
      GRUPOS.forEach(function (g, i) {
        var caja = nodo('div', 'menu-grupo');
        var titulo = nodo('p', 'menu-titulo', g[0]);
        titulo.id = 'menu-grupo-' + i;
        caja.setAttribute('role', 'group');
        caja.setAttribute('aria-labelledby', titulo.id);
        caja.appendChild(titulo);
        menu.appendChild(caja);
      });
      var ir = nodo('nav', 'menu-grupo menu-ir');
      ir.setAttribute('aria-label', 'Ir a una sección');
      ir.appendChild(nodo('p', 'menu-titulo', 'Ir a'));
      IR_A.forEach(function (d) {
        if (!document.getElementById(d[1])) return;
        var a = nodo('a', 'menu-enlace', d[0]);
        a.href = '#' + d[1];
        ir.appendChild(a);
      });
      menu.appendChild(ir);
    }
    var cajas = menu.querySelectorAll('.menu-grupo');
    var botones = {};
    menu.querySelectorAll('button.fab-action').forEach(function (b) {
      var clave = HERRAMIENTAS[b.id] ? b.id : b.dataset.action;
      if (HERRAMIENTAS[clave]) botones[clave] = b;
    });
    GRUPOS.forEach(function (g, i) {
      g[1].forEach(function (clave) {
        var b = botones[clave];
        if (!b) return;
        if (!b.classList.contains('con-nombre')) {
          var h = HERRAMIENTAS[clave];
          b.classList.add('con-nombre');
          b.dataset.nombre = h[0];
          b.setAttribute('aria-label', h[0]);
          b.removeAttribute('title');
          b.style.setProperty('--icono', 'url("data:image/svg+xml,' + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="#000" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + h[1] + '"/></svg>') + '")');
        }
        if (b.parentNode !== cajas[i]) cajas[i].appendChild(b);
      });
    });
    menu.querySelectorAll(':scope > .fab-item').forEach(function (n) { n.hidden = !n.querySelector('.con-nombre'); });
  }

  function abierto() { return menu.classList.contains('open'); }
  function sincronizar() {
    var si = abierto();
    document.body.classList.toggle('menu-abierto', si);
    if (mas) mas.setAttribute('aria-expanded', si ? 'true' : 'false');
  }
  function alternar(origen) {
    if (!abierto()) { ordenar(); quienAbrio = origen; }
    interruptor.click();
    if (abierto()) {
      menu.scrollTop = 0;
      var primero = menu.querySelector('.con-nombre');
      if (primero) primero.focus({ preventScroll: true });
    }
  }

  function buscar() {
    if (typeof window.abrirBuscador === 'function') window.abrirBuscador();
  }

  /* «Seguir donde lo dejaste»: se guarda solo en este navegador. */
  var CLAVE = 'mr-ultima-seccion';
  var SECCIONES = [['parte-i', 'Marco pedagógico'], ['decalogo', 'Decálogo de mediación'], ['protocolo', 'Protocolo en tres fases'],
    ['anatomia', 'Anatomía de la página'], ['raices', 'Raíces visuales'], ['parte-ii', 'Primeras etapas'], ['parte-iii', 'Línea del tiempo'],
    ['glosario', 'Glosario'], ['selector-docente', 'Elegir una obra'], ['catalogo', 'Catálogo'], ['curriculo', 'Currículo'],
    ['puentes-lectores', 'Puentes lectores'], ['itinerarios', 'Itinerarios'], ['universidad', 'Recorridos universitarios'],
    ['situaciones', 'Situaciones de aprendizaje'], ['recursos', 'Recursos para el aula']];
  var ultima = null;
  function recordar(linea) {
    var id = null;
    SECCIONES.forEach(function (s) {
      var n = document.getElementById(s[0]);
      if (n && n.getClientRects().length && n.getBoundingClientRect().top <= linea) id = s[0];
    });
    if (!id || id === ultima) return;
    ultima = id;
    try { localStorage.setItem(CLAVE, id); } catch (e) { /* sin almacenamiento */ }
  }
  function ofrecerSeguir() {
    var id = null, enlace = document.getElementById('portadaSeguir');
    try { id = localStorage.getItem(CLAVE); } catch (e) { /* sin almacenamiento */ }
    var s = SECCIONES.filter(function (x) { return x[0] === id; })[0];
    if (!enlace || !s) return;
    enlace.href = '#' + s[0];
    enlace.querySelector('b').textContent = s[1];
    enlace.hidden = false;
  }

  /* Destino en el que está el lector: el último de la barra ya rebasado. */
  function marcar() {
    var linea = window.innerHeight * 0.4, actual = null;
    var zonas = [['portada', 'portada'], ['parte-i', null], ['selector-docente', 'selector-docente'],
      ['curriculo', null], ['situaciones', 'situaciones'], ['recursos', null]];
    zonas.forEach(function (z) {
      var n = document.getElementById(z[0]);
      if (n && n.getClientRects().length && n.getBoundingClientRect().top <= linea) actual = z[1];
    });
    recordar(linea);
    barra.querySelectorAll('a').forEach(function (a) {
      if (a.getAttribute('href') === '#' + actual) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  function iniciar() {
    menu = document.getElementById('fabItems');
    interruptor = document.getElementById('tools-fab-toggle');
    barra = document.getElementById('barraMovil');
    if (!menu || !interruptor) return;
    ofrecerSeguir();
    ordenar();
    setTimeout(ordenar, 900);
    interruptor.addEventListener('pointerdown', ordenar);
    new MutationObserver(sincronizar).observe(menu, { attributes: true, attributeFilter: ['class'] });

    /* Al elegir algo, el menú se cierra. */
    menu.addEventListener('click', function (e) {
      if (e.target.closest('button, a') && abierto()) interruptor.click();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && document.body.classList.contains('menu-abierto')) (quienAbrio || interruptor).focus();
    }, true);

    if (!barra) return;
    mas = document.getElementById('barraMas');
    mas.addEventListener('click', function (e) { e.stopPropagation(); alternar(mas); });
    interruptor.addEventListener('click', function (e) { if (e.isTrusted) quienAbrio = interruptor; });
    document.getElementById('barraBuscar').addEventListener('click', buscar);

    var pendiente = false;
    window.addEventListener('scroll', function () {
      if (pendiente) return;
      pendiente = true;
      requestAnimationFrame(function () { pendiente = false; marcar(); });
    }, { passive: true });
    marcar();

    /* Con el teclado en pantalla, la barra se aparta. */
    var escribe = function (n) { return n && n.matches && n.matches('input:not([type=checkbox]):not([type=radio]):not([type=range]), textarea, select'); };
    document.addEventListener('focusin', function (e) { document.body.classList.toggle('escribiendo', !!escribe(e.target)); });
    document.addEventListener('focusout', function () { document.body.classList.remove('escribiendo'); });
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', iniciar);
  else iniciar();
})();
