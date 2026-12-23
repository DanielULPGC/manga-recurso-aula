// Cuestionarios: preguntas propias en todas las etapas del catálogo y dirigidas al alumnado.
const { test, expect } = require('@playwright/test');
/* global CATALOGO, QUIZ_BANCO, QUIZ_FALLBACK, QUIZ_NIVEL, LECTURA_ALIAS, _normalizeTituloLectura, _quizGetPreguntas */

test.beforeEach(async ({ page }) => {
  await page.goto('/recurso.html');
  await page.waitForFunction(() => typeof window.openQuizFor === 'function' && document.querySelector('.cat-card'));
});

test('cada obra y etapa del catálogo tiene preguntas propias', async ({ page }) => {
  const malas = await page.evaluate(() => {
    const r = [];
    for (const t of CATALOGO.filter(x => x.niveles.length)) {
      const banco = QUIZ_BANCO[t.titulo] || QUIZ_BANCO[LECTURA_ALIAS[_normalizeTituloLectura(t.titulo)]];
      if (!banco) { r.push(t.titulo + ': sin banco'); continue; }
      const etapas = t.niveles.map(n => n.toLowerCase());
      for (const k of Object.keys(banco.niveles)) if (!etapas.includes(k)) r.push(`${t.titulo}: ${k} no está en la ficha`);
      for (const n of etapas) {
        const qs = _quizGetPreguntas(t.titulo, n, t.uso);
        if (qs.length < 2) r.push(`${t.titulo} ${n}: ${qs.length}`);
        if (!banco.niveles[n] && !Object.values(QUIZ_NIVEL).some(u => u[n] === qs[qs.length - 1])) r.push(`${t.titulo} ${n}: sin pregunta de la etapa`);
      }
    }
    return r;
  });
  expect(malas).toEqual([]);
});

test('las preguntas están bien formadas, hablan al alumnado y la longitud no delata la respuesta', async ({ page }) => {
  const r = await page.evaluate(() => {
    const todas = [
      ...Object.values(QUIZ_BANCO).flatMap(b => Object.values(b.niveles).flat()),
      ...Object.values(QUIZ_FALLBACK).flat(),
      ...Object.values(QUIZ_NIVEL).flatMap(u => Object.values(u)),
    ];
    const docente = /\b([Ee]l alumno|alumnado|LOMLOE|CCL|pedagógic)|(^|\. )Conecta con/;
    const cerradas = todas.filter(q => q.respuesta !== null);
    const larga = cerradas.filter(q => q.opciones.every((o, i) => i === q.respuesta || o.length < q.opciones[q.respuesta].length));
    return {
      mal: todas.filter(q => q.opciones.length !== 4 || new Set(q.opciones).size !== 4 || !q.explicacion
        || (q.respuesta !== null && !q.opciones[q.respuesta])).map(q => q.p),
      docente: todas.filter(q => docente.test([q.p, ...q.opciones, q.explicacion].join(' '))).map(q => q.p),
      proporcion: larga.length / cerradas.length,
    };
  });
  expect(r.mal).toEqual([]);
  expect(r.docente).toEqual([]);
  expect(r.proporcion).toBeLessThan(0.33);
});

test('una etapa sin banco propio muestra las preguntas más próximas y una de su nivel', async ({ page }) => {
  await page.evaluate(() => window.openQuizFor('Pluto', 'ciencia', 'universidad'));
  await expect(page.locator('#quizModal .quiz-progress-label')).toHaveText('1 / 3');
});
