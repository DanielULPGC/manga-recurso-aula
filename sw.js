/**
 * sw.js — Service Worker para El manga como recurso didáctico
 * Biblioteca Campus del Obelisco · Aula de Cómic · ULPGC
 * Versión: 5.134.0  (minificacion real, script de release, version unica)
 *
 * ── PROTOCOLO DE MANTENIMIENTO ─────────────────────────────────
 * Cada vez que se publique una nueva versión del recurso:
 *   1. Incrementar version.json.
 *   2. Ejecutar npm run build para actualizar CACHE_NAME y la cabecera.
 *   3. Verificar que PRECACHE_ASSETS incluye todos los assets nuevos.
 * Sin este paso, los usuarios con caché previa no recibirán
 * las actualizaciones hasta que limpien el navegador manualmente.
 * ───────────────────────────────────────────────────────────────
 *
 * Estrategia de caché:
 *   · Primero la red → páginas, estilos, programas y datos: quien tiene
 *     conexión ve siempre la última versión. Sin conexión, o si la red
 *     tarda más de 4 s, se usa la copia guardada.
 *   · Primero la copia → imágenes y tipografías.
 *   · La copia se llena siempre desde el servidor (cache: 'reload'), nunca
 *     desde la memoria temporal del navegador, que puede ser antigua.
 *   · Las tipografías son locales (assets/fonts): las básicas se
 *     precachean y el resto se guarda la primera vez que se usa.
 */

'use strict';

/* ── VERSIÓN DE CACHÉ ── generada desde version.json ── */
const CACHE_NAME = 'manga-ulpgc-v5.134.0';

/* ── Assets precacheados en la instalación del SW ─────────────────
   Incluir aquí cualquier archivo nuevo que se añada al proyecto. */
const PRECACHE_ASSETS = [
  './',
  './index.html',
  './recurso.html',
  './ficha-trabajo-manga.html',
  './landing/htm-app.js',
  './css/fuentes.css',
  './assets/fonts/shippori-mincho-b1-latin-400-normal.woff2',
  './assets/fonts/shippori-mincho-b1-latin-600-normal.woff2',
  './assets/fonts/jetbrains-mono-latin-400-normal.woff2',
  './assets/libs/qrcode.min.js',
  './css/estilos.css',
  './css/editorial.css',
  './css/editorial-extras.css',
  './css/ficha-trabajo.css',
  './js/core/config.js',
  './js/core/utils.js',
  './js/core/curriculo.js',
  './js/app.min.js',
  './js/curriculo-normativa.js',
  './js/guia-fix.js',
  './js/datos.min.js',
  './js/vinetas-generator.js',
  './js/actividad-vinetas.js',
  './js/autocomprobacion-datos.js',
  './js/autocomprobacion.js',
  './js/segmentacion.js',
  './js/mediacion.js',
  './js/planificador.js',
  './js/catalog-collapse.js',
  './js/etapa-selector.js',
  './js/left-dock.js',
  './js/navegacion.js',
  './js/vistas.js',
  './img/partes/mini-1.jpg',
  './img/partes/mini-2.jpg',
  './img/partes/mini-3.jpg',
  './img/partes/mini-4.jpg',
  './img/partes/parte-2.jpg',
  './img/partes/parte-3.jpg',
  './img/partes/parte-4.jpg',
  './img/partes/busch-1865.jpg',
  './img/partes/harunobu-1767.jpg',
  './img/partes/harumachi-1775.jpg',
  './img/partes/shiranui-1849.jpg',
  './img/partes/shiranui-cubierta.jpg',
  './img/partes/kuniyoshi-1843.jpg',
  './img/partes/kuniyoshi-1847.jpg',
  './img/partes/kuniyoshi-1853.jpg',
  './img/partes/kunichika-1864.jpg',
  './img/partes/kitazawa-1902.jpg',
  './img/partes/kitazawa-1913.jpg',
  './img/partes/mcmanus-1915.jpg',
  './img/partes/shochan-1926-p10.jpg',
  './img/partes/shochan-1926-p11.jpg',
  './img/partes/shochan-1926-p52-53.jpg',
  './img/partes/hiroshige-1857.jpg',
  './js/overlay-fab-hide.js',
  './js/filter-collapse-sticky.js',
  './js/timeline-jump.js',
  './js/url-state.js',
  './js/ficha-pdf.js',
  './js/ficha-trabajo.js',
  './js/modo-lectura.js',
  './jardin-de-tinta.html',
  './js/jardin-arte.js',
  './js/jardin-scroll.js',
  './js/jardin-proyeccion.js',
  './img/gran-ola-jp1847.jpg',
  './img/hiroshige-lluvia.jpg',
  './img/sharaku-actor.jpg',
  './img/kuniyoshi-esqueleto.jpg',
  './img/raices-atlas/hokusai-manga-rostros.jpg',
  './img/raices-atlas/kuniyoshi-triptico.jpg',
  './manifest.json',
  './sw-register.js',
  './icons/icon.svg',
  './intro/card.html',
  './img/intro/1775.jpg',
  './img/intro/1794.jpg',
  './img/intro/1814.jpg',
  './img/intro/1857.jpg',
  './img/banner-ulpgc-aulacomic.webp',
  './img/logo-aula-comic.webp',
  './ficha_trabajo_manga.pdf',
  './assets/libs/react.production.min.js',
  './assets/libs/react-dom.production.min.js',
  './assets/libs/framer-motion.js',
  './assets/libs/htm.js',
  './assets/libs/d3.min.js',
  './landing/portada-bind.js',
  './landing/intro-boot.js',
  './landing/tailwind.css',
  './icons/icon-180.png',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/icon-192-maskable.png',
  './icons/icon-512-maskable.png',
  './css/marco-bloques.css',
  './css/marco-bloques-2.css',
  './css/estructura.css',
  './css/pendientes.css',
  './css/a11y-contrast.css',
  './css/preferencias.css',
  './css/andamiaje-lectura.css',
  './css/v551-visual.css',
  './css/orden-lectura.css',
  './css/lectura.css',
  './css/navegacion.css',
  './css/sistema.css',
  './css/vistas.css',
  './css/movil.css',
  './js/parte-nav.js',
  './js/preferencias.js',
  './js/andamiaje-lectura.js',
  './js/v551-reveal.js',
  './js/orden-lectura.js',
];

const PREFIJO = 'manga-ulpgc-';
const ESPERA_RED = 4000;

/* ── INSTALACIÓN: precachear assets estáticos ─────────────────── */
self.addEventListener('install', event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(PRECACHE_ASSETS.map(url => new Request(url, { cache: 'reload' }))))
      .then(() => self.skipWaiting())   // activa el SW nuevo inmediatamente
  );
});

/* Hasta la 5.107 las páginas se servían de la copia guardada y podían quedar atascadas. */
function esAnteriorA5108(nombre) {
  const v = /^manga-ulpgc-v(\d+)\.(\d+)/.exec(nombre);
  return !!v && (Number(v[1]) < 5 || (Number(v[1]) === 5 && Number(v[2]) < 108));
}

/* ── ACTIVACIÓN: limpiar cachés de versiones anteriores ──────── */
self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    const antiguas = (await caches.keys()).filter(k => k.startsWith(PREFIJO) && k !== CACHE_NAME);
    await Promise.all(antiguas.map(k => caches.delete(k)));
    await self.clients.claim();
    // Una sola vez, al salir de una versión que podía estar atascada: se recarga la página abierta.
    if (antiguas.some(esAnteriorA5108)) {
      const abiertas = await self.clients.matchAll({ type: 'window' });
      // Sin esperar: la recarga necesita que la activación haya terminado.
      abiertas.forEach(c => { c.navigate(c.url).catch(() => null); });
    }
  })());
});

function guardar(request, response) {
  if (response.ok && response.type !== 'opaque') {
    const copia = response.clone();
    caches.open(CACHE_NAME).then(cache => cache.put(request, copia)).catch(() => {});
  }
  return response;
}

async function copiaDe(request) {
  const exacta = await caches.match(request);
  if (exacta) return exacta;
  const sinVersion = await caches.match(request, { ignoreSearch: true });
  if (sinVersion) return sinVersion;
  return request.mode === 'navigate' ? caches.match('./index.html') : undefined;
}

/* La red manda; la copia guardada solo cubre los cortes y las esperas largas. */
async function primeroRed(event) {
  const { request } = event;
  const red = fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => guardar(request, r));
  event.waitUntil(red.catch(() => {}));
  const espera = new Promise(resolve => setTimeout(resolve, ESPERA_RED));
  try {
    const respuesta = await Promise.race([red, espera]);
    if (respuesta) return respuesta;
  } catch (_) { /* sin conexión */ }
  return (await copiaDe(request)) || red;
}

/* Las imágenes se sirven de la copia. La primera vez se piden al servidor, no a la caché del navegador:
   si no, una lámina sustituida podía quedar guardada en su versión antigua. */
async function primeroCopia(request) {
  return (await caches.match(request))
    || fetch(request.url, { cache: 'no-cache', credentials: 'same-origin' }).then(r => guardar(request, r));
}

/* ── FETCH ────────────────────────────────────────────────────── */
self.addEventListener('fetch', event => {
  const { request } = event;
  if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return;
  const cambia = request.mode === 'navigate' || /^(document|iframe|script|style|manifest)$/.test(request.destination)
    || /\.(html|js|css|json)$/.test(new URL(request.url).pathname);
  event.respondWith(cambia ? primeroRed(event) : primeroCopia(request));
});
