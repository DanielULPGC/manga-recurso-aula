// Actividades exprés ajustadas a la obra y aviso de los cuestionarios sin contrastar.
const { test, expect } = require('@playwright/test');
/* global filterByTitle, CATALOGO, QUIZ_BANCO, QUIZ_SIN_CONTRASTAR, _actividadesExpres, openQuizFor */

test.beforeEach(async ({ page }) => {
  await page.goto('/recurso.html');
  await page.waitForFunction(() => window._actividadesExpres && document.querySelector('.cat-card'));
});

test('las actividades exprés se ajustan al formato y a la etapa', async ({ page }) => {
  const r = await page.evaluate(() => {
    const de = t => _actividadesExpres(t).map(x => x[1] + x[2]).join(' ');
    const activas = CATALOGO.filter(t => t.niveles.length);
    return {
      pocas: activas.filter(t => _actividadesExpres(t.titulo).length < 3).map(t => t.titulo),
      primaria: activas.filter(t => t.niveles.includes('Primaria') && t.titulo !== 'Gon' && !/· Primaria/.test(de(t.titulo))).map(t => t.titulo),
      ajenas: activas.filter(t => !t.niveles.includes('Primaria') && /· Primaria/.test(de(t.titulo))).map(t => t.titulo),
      suplanta: activas.filter(t => /como si fueras|protagonista|—|100%/.test(de(t.titulo))).map(t => t.titulo),
      gon: /Tapad los textos|bocadillo/.test(de('Gon')),
    };
  });
  expect(r).toEqual({ pocas: [], primaria: [], ajenas: [], suplanta: [], gon: false });
});

test('el cuestionario avisa solo cuando sus preguntas no se han contrastado', async ({ page }) => {
  const sobran = await page.evaluate(() => Object.entries(QUIZ_SIN_CONTRASTAR)
    .flatMap(([t, n]) => n.filter(x => !QUIZ_BANCO[t]?.niveles[x]).map(x => t + ' ' + x)));
  expect(sobran).toEqual([]);
  const aviso = page.locator('#quizAviso');
  await page.evaluate(() => openQuizFor('Leviatán', 'ciencia', 'bachillerato'));
  await expect(aviso).toBeVisible();
  await page.evaluate(() => { closeQuiz(); openQuizFor('Pluto', 'ciencia', 'bachillerato'); });
  await expect(aviso).toBeHidden();
  // Caso simulado: solo una de las dos etapas está pendiente.
  await page.evaluate(() => { closeQuiz(); QUIZ_SIN_CONTRASTAR['El pueblo de arena y escamas azules'] = ['secundaria']; openQuizFor('El pueblo de arena y escamas azules', 'emocional', 'primaria'); });
  await expect(aviso).toBeHidden();
  await page.locator('#quizNivelTabs button', { hasText: 'Secundaria' }).click();
  await expect(aviso).toBeVisible();
  // Validada con el ejemplar en diciembre de 2026.
  await page.evaluate(() => { closeQuiz(); openQuizFor('Makanai : la cocinera de las maiko', 'emocional', 'secundaria'); });
  await expect(aviso).toBeHidden();
});

test('las tarjetas con actividades de aula tienen el botón exprés y abre la actividad', async ({ page }) => {
  await expect.poll(() => page.evaluate(() => [...document.querySelectorAll('.cat-card')]
    .filter(c => c.querySelectorAll('.cat-expres-btn').length !== (c.querySelector('.cat-card-actions') ? 1 : 0)).length)).toBe(0);
  await page.evaluate(() => [...document.querySelectorAll('.cat-card')]
    .find(c => c.querySelector('.cat-title').textContent.trim() === 'Pluto').querySelector('.cat-expres-btn').click());
  await expect(page.locator('#expresTitleLine')).toHaveText('Pluto');
  await expect(page.locator('#expresOverlay')).toHaveClass(/open/);
});

test('en el móvil, los resultados de búsqueda muestran el título y el autor completos', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.evaluate(() => filterByTitle('Pluto'));
  const card = page.locator('.cat-card:visible', { hasText: 'Pluto' }).first();
  await expect(card.locator('.cat-expres-btn')).toBeVisible();
  const r = await card.evaluate(e => {
    const t = e.querySelector('.cat-title'), a = e.querySelector('.cat-author');
    return { ancho: t.getBoundingClientRect().width / e.getBoundingClientRect().width,
      cortado: [a, ...e.querySelectorAll('.cat-card-actions button')].some(x => x.scrollWidth > x.clientWidth + 1), sale: e.scrollWidth > e.clientWidth + 1 };
  });
  expect(r.ancho).toBeGreaterThan(0.6);
  expect(r.cortado).toBe(false);
  expect(r.sale).toBe(false);
});
