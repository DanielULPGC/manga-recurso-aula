#!/usr/bin/env node
// La CSP (script-src 'self') bloquea los manejadores en linea: el boton se ve,
// pero no responde. Esta comprobacion impide que vuelvan a introducirse.
import { readdir } from 'node:fs/promises';
import { failWithFindings, ok, readText, sitePath } from './check-utils.mjs';

const HANDLER = /\son(?:click|change|input|submit|key(?:down|up|press)|focus|blur|load|error|mouse\w+|pointer\w+|touch\w+)\s*=\s*\\?["']/gi;
const root = (await readdir(sitePath())).filter(n => n.endsWith('.html')).map(n => [n]);
const js = (await readdir(sitePath('js'))).filter(n => n.endsWith('.js') && !n.endsWith('.min.js')).map(n => ['js', n]);
const findings = [];

for (const parts of [...root, ...js]) {
  const text = await readText(sitePath(...parts));
  // Las paginas sin CSP no bloquean estos manejadores.
  if (parts.length === 1 && !text.includes('Content-Security-Policy')) continue;
  text.split(/\r?\n/).forEach((line, i) => {
    for (const m of line.matchAll(HANDLER)) {
      findings.push({ file: `${parts.join('/')}:${i + 1}`, message: `manejador en linea bloqueado por la CSP: ${m[0].trim()}` });
    }
  });
}

if (findings.length) failWithFindings('Manejadores en linea', findings);
else ok('sin manejadores en linea');
