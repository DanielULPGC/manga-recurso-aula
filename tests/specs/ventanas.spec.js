// Teclado, foco y contraste de todas las ventanas de recurso.html.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;
const RECURSO = '/recurso.html';

const VENTANAS = {
  'ficha': ["openFicha(document.querySelector('.cat-card'))", '#fichaOverlay'],
  'actividad exprés': ["openExpres(document.querySelector('.cat-card'))", '#expresOverlay'],
  'comparador': ["document.querySelectorAll('.cat-card').forEach((c, i) => { if (i < 3) toggleComp(c.querySelector('button')); }); openComp()", '#compOverlay'],
  'rúbrica': ["openRubricaFor('Pluto'); generarRubrica()", '#rubricaOverlay'],
  'secuencia': ['openSec()', '#secOverlay'],
  'mapa': ['openMapa()', '#mapaOverlay'],
  'lectura': ["openLecturaFor('Pluto', 'ciencia', 'bachillerato')", '#lecturaOverlay'],
  'historial': ['openHist()', '#histOverlay'],
  'guía': ["openGuia(); document.querySelector('#guiaPickerList input').click()", '#guiaOverlay'],
  'cuestionario': ["openQuizFor('Pluto', 'ciencia', 'bachillerato')", '#quizModal'],
  'exposición': ['openExpo()', '#expoModal'],
  'alumnado, lectura': ["openAlumno(); Object.assign(_alumnoState, { titulo: 'Pluto', uso: 'ciencia', nivel: 'secundaria', paso: 3 }); _alumnoRender()", '#alumnoModal'],
  'más consultados': ["logActivity('viewed', { title: 'Pluto', section: 'Quiz' }); openRanking()", '#rankingPanel'],
  'vocabulario': ['openVocabTest()', '#vocabModal'],
  'panel docente': ["openPanelDocente('exportar')", '#panelDocenteModal'],
  'vitrina': ["openVitrina(document.querySelector('#tl .card[data-titulo]'))", '#vitrineDrawer'],
  'detalle del catálogo': ["openCatDetail(document.querySelector('.cat-card'))", '#vitrineDrawer'],
  'preferencias': ["document.getElementById('prefFabBtn').click()", '.pref-panel'],
  'andamiaje': ["document.getElementById('andlFabBtn').click()", '.andl-modal'],
  'ficha desde el detalle': ["openCatDetail(document.querySelector('.cat-card')); document.getElementById('vitrineFichaBtn').click()", '#fichaOverlay'],
};

for (const [nombre, [abrir, sel]] of Object.entries(VENTANAS)) {
  test(`ventana «${nombre}»: el foco entra, no se escapa y vuelve; Escape cierra; sin fallos de axe`, async ({ page }) => {
    await page.goto(RECURSO);
    await page.waitForFunction(() => typeof window.openQuizFor === 'function' && document.querySelector('.cat-card'));
    await page.evaluate(() => { const b = document.querySelector('[data-action="openMapa"]'); b.id = 'abridor'; b.focus(); });
    const teniaFoco = await page.evaluate(() => document.activeElement.id === 'abridor');
    await page.evaluate(abrir);
    await page.waitForTimeout(600);
    const dentro = () => page.evaluate(s => document.querySelector(s).contains(document.activeElement), sel);
    expect(await dentro(), 'el foco entra').toBe(true);
    for (let i = 0; i < 40; i++) {
      await page.keyboard.press(i < 30 ? 'Tab' : 'Shift+Tab');
      expect(await dentro(), `el foco sigue dentro tras ${i + 1} pulsaciones`).toBe(true);
    }
    const { violations } = await new AxeBuilder({ page }).include(sel).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa']).analyze();
    expect(violations.map(v => `${v.id}: ${v.nodes.map(n => n.target.join(' ')).slice(0, 4).join(' ; ')}`)).toEqual([]);
    await page.keyboard.press('Escape');
    await page.waitForTimeout(500);
    expect(await page.evaluate(s => {
      const m = document.querySelector(s);
      return m.checkVisibility({ opacityProperty: true, visibilityProperty: true }) && !m.inert;
    }, sel), 'Escape cierra').toBe(false);
    expect(await page.evaluate(() => document.body.style.overflow)).not.toBe('hidden');
    if (teniaFoco && !/FabBtn|openCatDetail|openVitrina/.test(abrir)) {
      expect(await page.evaluate(() => document.activeElement.id), 'el foco vuelve').toBe('abridor');
    }
  });
}

test('la guía asigna a cada obra las competencias de su uso, no las mismas a todas', async ({ page }) => {
  await page.goto(RECURSO);
  await page.waitForFunction(() => window.openGuia && window.MANGA_CURRICULO);
  const html = await page.evaluate(async () => {
    let blob; window._descargarBlob = b => { blob = b; };
    openGuia();
    const usos = ['ciencia', 'historia'];
    usos.forEach(u => toggleGuiaItem(CATALOGO.find(t => t.uso.split(' ')[0] === u).titulo, true));
    generarGuia();
    return blob.text();
  });
  expect(html).toContain('STEM, CCL, CD');
  expect(html).toContain('CCL, CPSAA, CC<');
});

test('las estrellas de la ficha se pueden quitar con una segunda pulsación', async ({ page }) => {
  await page.goto(RECURSO);
  await page.waitForFunction(() => document.querySelector('.cat-card'));
  const n = await page.evaluate(() => {
    openFicha(document.querySelector('.cat-card'));
    const s = document.querySelectorAll('.ficha-star')[2], r = [];
    s.click(); r.push(document.querySelectorAll('.ficha-star.on').length);
    s.click(); r.push(document.querySelectorAll('.ficha-star.on').length);
    return r;
  });
  expect(n).toEqual([3, 0]);
});
