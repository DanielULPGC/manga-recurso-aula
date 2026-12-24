const { test, expect } = require('@playwright/test');

test.use({ storageState: { cookies: [], origins: [] } });

const abrir = async (page, ruta = '/recurso.html') => {
  await page.goto(ruta);
  await page.waitForLoadState('load');
  await page.waitForTimeout(1500);
};
const partes = page => page.evaluate(() => [...new Set([...document.querySelectorAll('body > [data-parte]')].filter(e => e.getClientRects().length).map(e => e.dataset.parte))]);
const arriba = (page, id) => page.evaluate(i => Math.round(document.getElementById(i).getBoundingClientRect().top), id);

test('se muestra una sola parte cada vez y nada queda sin asignar', async ({ page }) => {
  await abrir(page);
  expect(await partes(page)).toEqual(['inicio']);
  for (const p of ['i', 'ii', 'iii', 'iv']) {
    await page.click(`#partesNav a[data-vista="${p}"]`);
    await page.waitForTimeout(400);
    expect(await partes(page)).toEqual([p]);
    await expect(page.locator(`#partesNav a[data-vista="${p}"]`)).toHaveAttribute('aria-current', 'page');
    await expect(page.locator('#partesNav')).toBeInViewport();
    await expect(page.locator(`#parte-${p}`)).toBeInViewport();
  }
  const sueltos = await page.evaluate(() => {
    const out = []; let dentro = false;
    for (const n of document.body.children) {
      if (n.id === 'portada') dentro = true;
      if (n.id === 'partesPie') break;
      if (dentro && !/^(SCRIPT|STYLE|A)$/.test(n.tagName) && !n.dataset.parte) out.push(n.id || n.className);
    }
    return out;
  });
  expect(sueltos).toEqual([]);
});

test('cualquier enlace interno abre la parte de su destino', async ({ page }) => {
  await abrir(page);
  const ids = await page.evaluate(() => [...new Set([...document.querySelectorAll('a[href^="#"]')].map(a => a.getAttribute('href').slice(1)))].filter(i => i && i !== 'sc'));
  const rotos = await page.evaluate(lista => lista.filter(i => {
    const n = document.getElementById(i);
    if (!n) return true;
    window.vistas.mostrar('inicio');
    n.scrollIntoView();
    let p = n; while (p.parentNode !== document.body) p = p.parentNode;
    return p.dataset.parte && !p.getClientRects().length;
  }), ids);
  expect(rotos).toEqual([]);
});

test('enlaces directos, atrás y adelante', async ({ page }) => {
  await abrir(page, '/recurso.html#situaciones');
  expect(await partes(page)).toEqual(['iv']);
  expect(Math.abs(await arriba(page, 'situaciones'))).toBeLessThan(80);
  await page.click('#partesNav a[data-vista="i"]', { force: true });
  await page.waitForTimeout(600);
  expect(await partes(page)).toEqual(['i']);
  await page.goBack();
  await page.waitForTimeout(600);
  expect(await partes(page)).toEqual(['iv']);
  await page.goForward();
  await page.waitForTimeout(600);
  expect(await partes(page)).toEqual(['i']);
});

test('búsquedas y filtros por dirección abren el catálogo', async ({ page }) => {
  await abrir(page, '/recurso.html?q=tezuka');
  await expect.poll(() => partes(page)).toEqual(['iii']);
  await expect(page.locator('.cat-card.search-match, .cat-card').filter({ visible: true }).first()).toBeVisible();
});

test('el buscador lleva a un resultado de otra parte', async ({ page }) => {
  await abrir(page);
  await page.keyboard.press('Control+k');
  await page.keyboard.type('fortaleza');
  await page.locator('.grp-item[data-section="situaciones"]').first().click();
  await page.waitForTimeout(1200);
  expect(await partes(page)).toEqual(['iv']);
  await expect(page.locator('#sa-sa4 .sa-header')).toBeInViewport();
});

test('«Todo en una página» muestra todo, se recuerda y se puede deshacer', async ({ page }) => {
  await abrir(page);
  await page.click('#vistaTodo');
  expect(await partes(page)).toEqual(['inicio', 'i', 'ii', 'iii', 'iv']);
  await abrir(page);
  expect((await partes(page)).length).toBe(5);
  await page.click('#vistaTodo');
  expect(await partes(page)).toEqual(['inicio']);
});

test('al imprimir sale el recurso completo', async ({ page }) => {
  await abrir(page);
  await page.emulateMedia({ media: 'print' });
  expect((await partes(page)).length).toBe(5);
});

test('la cronología y los gráficos tienen tamaño al abrir su parte', async ({ page }) => {
  await abrir(page);
  await page.click('#partesNav a[data-vista="iii"]');
  await page.waitForTimeout(1000);
  const ancho = await page.evaluate(() => [document.getElementById('sc').clientWidth, document.querySelectorAll('.tl .card').length]);
  expect(ancho[0]).toBeGreaterThan(600);
  expect(ancho[1]).toBeGreaterThan(10);
});
