#!/usr/bin/env node
/** Comprueba que las cifras publicadas coinciden con js/datos.js. */
import { readFile } from 'node:fs/promises';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import vm from 'node:vm';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const leer = f => readFile(join(ROOT, f), 'utf8');
const ctx = { window: {} };
vm.createContext(ctx);
vm.runInContext(`${await leer('js/datos.js')};globalThis.C = CATALOGO`, ctx);
const total = ctx.C.length;
const avisos = ctx.C.filter(t => t.sensitive).length;

const errores = [];
const PAGINAS = ['index.html', 'recurso.html', 'parte-i-marco.html', 'manual-docente.html',
  'deck-claustro.html', 'manifest.json', 'README.md', 'js/app.js', 'js/catalog-collapse.js', 'landing/htm-app.js'];
for (const f of PAGINAS) {
  // Solo totales del fondo: cifras de tres digitos seguidas de "titulos".
  // En app.js solo cuentan los textos entre parentesis; el resto son notas de version.
  const patron = f === 'js/app.js' ? /\((\d{3}) títulos\)/g : /\b(\d{3}) títulos(?! con advertencia)/g;
  for (const [, n] of (await leer(f)).matchAll(patron)) {
    if (Number(n) !== total) errores.push(`${f}: publica ${n} títulos y hay ${total}`);
  }
}
// Recuadros grandes: el número y la palabra «títulos» van en elementos distintos.
for (const [f, patron] of [['landing/htm-app.js', /number="(\d+)"\s+suffix="títulos"/], ['jardin-de-tinta.html', /class="n">(\d+)<small>títulos/]]) {
  const n = (await leer(f)).match(patron)?.[1];
  if (Number(n) !== total) errores.push(`${f}: el recuadro publica ${n} títulos y hay ${total}`);
}
const m = (await leer('recurso.html')).match(/De los \d+ títulos del fondo, (\d+)/);
if (!m || Number(m[1]) !== avisos) errores.push(`recurso.html: publica ${m?.[1]} obras con aviso y hay ${avisos}`);
for (const [, n] of (await leer('recurso.html')).matchAll(/(\d+) títulos con advertencia/g)) {
  if (Number(n) !== avisos) errores.push(`recurso.html: publica ${n} títulos con advertencia y hay ${avisos}`);
}

if (errores.length) {
  console.error(`\nCifras desactualizadas\n- ${errores.join('\n- ')}`);
  process.exit(1);
}
console.log(`ok: cifras publicadas (${total} títulos, ${avisos} con aviso)`);
