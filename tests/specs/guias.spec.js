// Guías de lectura: propias de cada obra, ajustadas a su etapa y ausentes en las obras retiradas.
const { test, expect } = require('@playwright/test');

test.beforeEach(async ({ page }) => {
  await page.goto('/recurso.html');
  await page.waitForFunction(() => typeof window.openLectura === 'function' && document.querySelector('.cat-card'));
});

test('cada obra ofrece una guía propia para cada una de sus etapas', async ({ page }) => {
  const r = await page.evaluate(() => {
    const malas = [];
    for (const t of CATALOGO.filter(x => x.niveles.length)) {
      if (!_lecturaEspecifica(t.titulo)?.nota_docente) malas.push(t.titulo + ': sin guía');
      for (const n of t.nivel.split(' ')) {
        const g = _lecturaDeNivel(t.titulo, n);
        if (!g || !(g.antes.length && g.durante.length && g.despues.length && g.visual)) malas.push(`${t.titulo} [${n}]`);
      }
    }
    return malas;
  });
  expect(r).toEqual([]);
});

test('las obras retiradas no ofrecen guía, cuestionario, actividad ni andamiaje', async ({ page }) => {
  const r = await page.evaluate(() => {
    const retiradas = CATALOGO.filter(t => !t.niveles.length).map(t => t.titulo);
    const malas = [];
    for (const c of document.querySelectorAll('.cat-card')) {
      const t = c.querySelector('.cat-title').textContent.trim();
      if (!retiradas.includes(t)) continue;
      for (const abrir of [openLectura, openQuiz, openExpres]) {
        abrir(c);
        if (document.querySelector('.lectura-nivel-tab') || !document.querySelector('.lectura-retirada')) malas.push(t + ' lectura');
        if (document.querySelector('#quizOverlay.open, #expresOverlay.open')) malas.push(t + ' abierta');
        closeLectura();
      }
      openFicha(c);
      if (document.querySelector('#fichaQuestions li')) malas.push(t + ' ficha');
      closeFicha();
    }
    document.getElementById('andlFabBtn').click();
    const lista = document.querySelector('.andl-modal').textContent;
    return { n: retiradas.length, malas, andamiaje: retiradas.filter(t => lista.includes(t)) };
  });
  expect(r.n).toBeGreaterThan(0);
  expect(r.malas).toEqual([]);
  expect(r.andamiaje).toEqual([]);
});

test('las guías no se quedan huérfanas ni se dirigen a una etapa inferior a la del aviso', async ({ page }) => {
  const r = await page.evaluate(() => {
    const usadas = new Set(CATALOGO.map(t => _lecturaEspecifica(t.titulo)));
    const huerfanas = Object.keys(LECTURA_TITULOS).filter(k => !usadas.has(LECTURA_TITULOS[k]));
    const edad = CATALOGO.filter(t => /1[4-8]\+/.test(t.sens_label || '')).filter(t => _lecturaEspecifica(t.titulo)?.niveles.primaria).map(t => t.titulo);
    return { huerfanas, edad };
  });
  expect(r).toEqual({ huerfanas: [], edad: [] });
});
