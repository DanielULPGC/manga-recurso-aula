const { test, expect } = require('@playwright/test');

async function abrir(page, ancho = 390) {
  await page.setViewportSize({ width: ancho, height: 844 });
  await page.goto('/recurso.html');
  await page.waitForLoadState('load');
  await page.waitForTimeout(1500);
}

test('la barra móvil sustituye a los botones flotantes y marca dónde está el lector', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('#barraMovil')).toBeVisible();
  await expect(page.locator('#leftDock')).toBeHidden();
  await expect(page.locator('#tools-fab-toggle')).toBeHidden();
  const bajos = await page.evaluate(() => [...document.querySelectorAll('#barraMovil a, #barraMovil button')].filter(e => { const r = e.getBoundingClientRect(); return r.width < 44 || r.height < 44; }).length);
  expect(bajos).toBe(0);
  await page.click('#barraMovil a[href="#situaciones"]');
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => Math.abs(document.getElementById('situaciones').getBoundingClientRect().top))).toBeLessThan(80);
  await expect(page.locator('#barraMovil a[href="#situaciones"]')).toHaveAttribute('aria-current', 'true');
  await page.setViewportSize({ width: 1366, height: 800 });
  await expect(page.locator('#barraMovil')).toBeHidden();
});

test('todas las herramientas del menú tienen nombre visible y distinto', async ({ page }) => {
  await abrir(page);
  await page.click('#barraMas');
  await expect(page.locator('#barraMas')).toHaveAttribute('aria-expanded', 'true');
  const nombres = await page.evaluate(() => [...document.querySelectorAll('#fabItems button.fab-action')].filter(b => b.checkVisibility())
    .map(b => [b.dataset.nombre, b.getAttribute('aria-label'), getComputedStyle(b, '::after').content]));
  expect(nombres.length).toBeGreaterThan(11);
  for (const [n, a, c] of nombres) { expect(n).toBeTruthy(); expect(a).toBe(n); expect(c).toContain(n); }
  expect(new Set(nombres.map(x => x[0])).size).toBe(nombres.length);
  await page.keyboard.press('Escape');
  await expect(page.locator('#barraMas')).toBeFocused();
  await expect(page.locator('#barraMas')).toHaveAttribute('aria-expanded', 'false');
});

test('el buscador general responde, ignora las tildes y abre la pestaña del resultado', async ({ page }) => {
  await abrir(page);
  await page.click('#barraBuscar');
  await expect(page.locator('#grpCampo')).toBeFocused();
  await page.keyboard.type('filosofia');
  await expect(page.locator('.grp-item').first()).toBeVisible();
  expect(await page.evaluate(() => scrollY)).toBe(0);
  await page.fill('#grpCampo', 'fortaleza');
  await page.locator('.grp-item[data-section="situaciones"]').first().click();
  await page.waitForTimeout(1200);
  await expect(page.locator('#sa-sa4 .sa-header')).toBeInViewport();
  await page.setViewportSize({ width: 1366, height: 800 });
  await page.fill('#globalSearch', 'tezuka');
  await expect(page.locator('#grpCampo')).toBeFocused();
  await expect(page.locator('#grpCampo')).toHaveValue('tezuka');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press('Enter');
  await page.waitForTimeout(1200);
  await expect(page.locator('#globalResultsPanel')).toBeHidden();
});

test('las estampas de las partes llevan crédito y resolución suficiente', async ({ page }) => {
  for (const ancho of [390, 900, 1366, 1920]) {
    await abrir(page, ancho);
    const datos = await page.evaluate(async () => {
      const imgs = [...document.querySelectorAll('.parte-estampa img, .path-img')];
      return Promise.all(imgs.map(async i => { i.loading = 'eager'; await i.decode(); return [i.src, i.naturalWidth / i.getBoundingClientRect().width]; }));
    });
    expect(datos.length).toBe(7);
    for (const [src, densidad] of datos) expect(densidad, src).toBeGreaterThan(1.95);
  }
  for (const pie of await page.locator('.parte-estampa figcaption').allInnerTexts()) expect(pie).toMatch(/(Hokusai|Hanasato).*Dominio público/s);
});

test('la portada ofrece seguir donde se dejó', async ({ page }) => {
  await abrir(page);
  await expect(page.locator('#portadaSeguir')).toBeHidden();
  await page.click('#barraMovil a[href="#situaciones"]');
  await page.waitForTimeout(800);
  await page.goto('/recurso.html');
  await expect(page.locator('#portadaSeguir')).toContainText('Situaciones de aprendizaje');
});
