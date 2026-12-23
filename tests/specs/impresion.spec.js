// Lo que se imprime: ninguna hoja en blanco, sin mandos en el papel y con tinta oscura.
const { test, expect } = require('@playwright/test');
const AxeBuilder = require('@axe-core/playwright').default;

const IMPRESOS = {
  'ficha': ["openFicha([...document.querySelectorAll('.cat-card')][3]); document.getElementById('fichaNotaObs').value = 'Nota escrita a mano'; printModal('printing-ficha')", ['Preguntas para el aula', 'Nota escrita a mano']],
  'rúbrica': ["openRubricaFor('Pluto'); generarRubrica(); printModal('printing-rubrica')", ['Pluto', 'Sobresaliente']],
  'actividad exprés': ["openExpres([...document.querySelectorAll('.cat-card')][3]); printModal('printing-expres')", ['Mangavisión', 'min']],
  'secuencia': ["openSec(); document.getElementById('secTitulo').value = 'Pluto'; document.getElementById('secGenBtn').click()", ['Pluto'], "printModal('printing-sec')"],
  'lectura': ["openLecturaFor('Pluto', 'ciencia', 'bachillerato'); printModal('printing-lectura')", ['Pluto', 'Nota docente']],
  'ficha en PDF': ["printFichaPDF('Pluto')", ['Pluto', 'Sugerencias de aula']],
  'andamiaje': ["document.getElementById('andlFabBtn').click(); document.querySelectorAll('.andl-picker-opt')[5].click()", ['Antes de leer']],
  'página completa': ['printAll()', ['Decálogo', 'Situaciones de aprendizaje', 'Instrumentos de evaluación']],
};

for (const [nombre, [abrir, textos, despues]] of Object.entries(IMPRESOS)) {
  test(`impresión «${nombre}»: no sale en blanco, sin botones y con texto oscuro`, async ({ page }) => {
    await page.addInitScript(() => { window.print = () => {}; });
    await page.goto('/recurso.html');
    await page.waitForFunction(() => typeof window.openQuizFor === 'function' && document.querySelector('.cat-card'));
    await page.evaluate(abrir);
    await page.waitForTimeout(700);
    if (despues) { await page.evaluate(despues); await page.waitForTimeout(400); }
    await page.emulateMedia({ media: 'print' });
    const r = await page.evaluate(enPdf => {
      const ve = e => e.checkVisibility({ opacityProperty: true, visibilityProperty: true });
      const claros = [];
      const w = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) {
        const e = n.parentElement;
        if (!n.data.trim() || !ve(e) || e.closest('svg') || e.matches('.ficha-star')) continue;
        const [r, g, b] = getComputedStyle(e).color.match(/[\d.]+/g).map(Number);
        if (!enPdf && (r + g + b) / 3 > 150) claros.push(n.data.trim().slice(0, 40));
      }
      const flotantes = [...document.querySelectorAll('body *')].filter(e => getComputedStyle(e).position === 'fixed' && ve(e) && e.offsetHeight > 0 && !e.matches('.andl-overlay, .andl-overlay *')).map(e => e.id || e.className);
      const mandos = [...document.querySelectorAll('button')].filter(e => ve(e) && /cerrar|imprimir|generar|copiar|siguiente|ver todo|guardar/i.test(e.textContent)).map(e => e.textContent.trim());
      return { texto: document.body.innerText, claros, flotantes, mandos };
    }, nombre === 'ficha en PDF');
    for (const t of textos) expect(r.texto.toLowerCase()).toContain(t.toLowerCase());
    expect(r.claros, 'texto claro sobre papel').toEqual([]);
    expect(r.flotantes, 'elementos fijos').toEqual([]);
    expect(r.mandos, 'botones en el papel').toEqual([]);
  });
}

for (const p of ['parte-i-marco', 'manual-docente', 'pagina-vacia', 'ficha-trabajo-manga', 'jardin-de-tinta', 'deck-claustro']) {
  test(`${p}: accesible, con icono y sin desbordarse en el móvil`, async ({ page }) => {
    const fallos = [];
    page.on('response', r => { if (r.status() >= 400) fallos.push(r.url()); });
    await page.setViewportSize({ width: 390, height: 800 });
    await page.goto(`/${p}.html`);
    await page.waitForTimeout(600);
    expect(fallos).toEqual([]);
    if (p !== 'deck-claustro') await expect(page.locator('main')).toHaveCount(1);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(1);
    const axe = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).exclude('.ono-vacia').analyze();
    expect(axe.violations.map(v => `${v.id}: ${v.nodes[0].target}`)).toEqual([]);
  });
}

test('presentación: ningún bloque pisa el pie de la diapositiva', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/deck-claustro.html');
  await page.waitForTimeout(500);
  const pisados = await page.evaluate(() => [...document.querySelectorAll('deck-stage > section')].filter(s => {
    const pie = s.querySelector('.s-foot'); if (!pie) return false;
    const y = pie.getBoundingClientRect().top;
    return [...s.querySelectorAll('*')].some(e => !pie.contains(e) && e.getBoundingClientRect().bottom > y + 1);
  }).map(s => s.dataset.screenLabel));
  expect(pisados).toEqual([]);
});

test('presentación: el texto cabe en su recuadro', async ({ page }) => {
  await page.setViewportSize({ width: 1920, height: 1080 });
  await page.goto('/deck-claustro.html');
  await page.waitForTimeout(500);
  const fuera = await page.evaluate(() => [...document.querySelectorAll('.grid-3x2, .dec-row, .proto-3')].flatMap(g => {
    const b = g.getBoundingClientRect().bottom + 1;
    return [...g.querySelectorAll('*')].filter(e => e.getBoundingClientRect().bottom > b).map(e => e.textContent.trim().slice(0, 40));
  }));
  expect(fuera).toEqual([]);
});

test('documentos imprimibles: una hoja por plantilla', async ({ page }) => {
  for (const [p, n] of [['manual-docente', 5], ['pagina-vacia', 3], ['deck-claustro', 8]]) {
    await page.goto(`/${p}.html`);
    await page.waitForTimeout(500);
    const pdf = (await page.pdf({ format: 'A4', preferCSSPageSize: true })).toString('latin1');
    expect((pdf.match(/\/Type\s*\/Page[^s]/g) || []).length, p).toBe(n);
  }
});

test('ensayos y catálogos: ni la actividad exprés ni el andamiaje hablan de protagonista', async ({ page }) => {
  await page.goto('/recurso.html');
  await page.waitForFunction(() => window.SIN_RELATO && window.openExpres && document.querySelector('.cat-card'));
  const r = await page.evaluate(() => {
    const cards = [...document.querySelectorAll('.cat-card')];
    const malos = [], ausentes = [];
    for (const t of window.SIN_RELATO) {
      const c = cards.find(x => x.querySelector('.cat-title').textContent.trim() === t);
      if (!c) { ausentes.push(t); continue; }
      for (let i = 0; i < 8; i++) {
        openExpres(c);
        const x = document.getElementById('expresInstrucciones').textContent;
        if (/protagonista|personaje|historia/i.test(x.replace(t, ''))) malos.push(t + ': ' + x);
      }
    }
    return { malos, ausentes };
  });
  expect(r).toEqual({ malos: [], ausentes: [] });
});
