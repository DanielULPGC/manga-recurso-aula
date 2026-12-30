// Intro, portada y Jardín de tinta.
const { test, expect } = require('@playwright/test');

const menudos = () => {
  const r = [], p = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = p.nextNode(); n; n = p.nextNode()) {
    const e = n.parentElement;
    if (!n.data.trim() || !e.checkVisibility() || e.closest('script, style, svg, noscript')) continue;
    if (parseFloat(getComputedStyle(e).fontSize) < 13) r.push(n.data.trim().slice(0, 30));
  }
  return r;
};

test('la intro muestra cinco imágenes nítidas, dura unos 25 segundos y da paso a la portada', async ({ page }) => {
  test.setTimeout(60000);
  const inicio = Date.now();
  await page.goto('/index.html');
  const marco = page.frameLocator('#intro-card');
  await expect(marco.locator('.paso.ver img')).toBeVisible({ timeout: 4000 });
  await expect(marco.locator('h1')).toHaveText('El manga como recurso didáctico');
  await expect(marco.locator('h1')).toBeVisible();
  for (const [width, height] of [[320, 640], [360, 640], [390, 844], [844, 390], [1920, 1080], [1366, 768]]) {
    await page.setViewportSize({ width, height });
    const choques = await marco.locator('body').evaluate(() => {
      const t = document.querySelector('.titulo').getBoundingClientRect().bottom;
      return [...document.querySelectorAll('.lamina img, .anio')].filter(e => e.getBoundingClientRect().top < t).length;
    });
    expect(choques, `título sobre la lámina a ${width} px`).toBe(0);
  }
  const t0 = Date.now();
  const imgs = await marco.locator('img').evaluateAll(l => Promise.all(l.map(async i => {
    await i.decode(); return { nombre: i.src, d: i.naturalWidth / i.offsetWidth };
  })));
  expect(imgs.length).toBe(5);
  expect(imgs.filter(i => i.d < 1.95)).toEqual([]);
  await expect(page.locator('#intro-overlay')).toBeHidden({ timeout: 34000 });
  expect(Date.now() - inicio).toBeGreaterThan(24500);
  expect(Date.now() - t0).toBeGreaterThan(9000);
});

test('la intro se salta con el botón y con Escape', async ({ page }) => {
  await page.goto('/index.html');
  await page.locator('#intro-skip').click();
  await expect(page.locator('#intro-overlay')).toBeHidden({ timeout: 2000 });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload();
  await expect(page.locator('#intro-skip')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.locator('#intro-overlay')).toBeHidden({ timeout: 2000 });
});

for (const ancho of [390, 1366]) {
  test(`portada y Jardín legibles y sin desbordes a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 768 });
    await page.addInitScript(() => sessionStorage.setItem('introSeen', '1'));
    for (const ruta of ['/index.html', '/jardin-de-tinta.html']) {
      await page.goto(ruta);
      await page.waitForTimeout(2500);
      expect(await page.evaluate(menudos), ruta).toEqual([]);
      expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth), ruta).toBeLessThanOrEqual(0);
    }
  });
}

test('los perfiles de la portada se ven sin desplazarse en un portátil', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.addInitScript(() => sessionStorage.setItem('introSeen', '1'));
  await page.goto('/index.html');
  await page.waitForTimeout(3000);
  const c = await page.locator('.portada-perfil').evaluateAll(l => l.map(e => e.getBoundingClientRect().bottom));
  expect(c.length).toBe(5);
  expect(Math.max(...c)).toBeLessThanOrEqual(768);
});

test('cada enlace de la portada llega a un destino que existe', async ({ page }) => {
  await page.addInitScript(() => sessionStorage.setItem('introSeen', '1'));
  await page.goto('/index.html');
  await page.waitForTimeout(2000);
  const anclas = await page.locator('#root a[href*="recurso.html"]').evaluateAll(l =>
    [...new Set(l.map(a => a.getAttribute('href').split('#')[1]).filter(Boolean))]);
  expect(anclas.length).toBeGreaterThan(14);
  await page.goto('/recurso.html');
  expect(await page.evaluate(ids => ids.filter(i => !document.getElementById(i)), anclas)).toEqual([]);
});

test('el Jardín se proyecta estampa a estampa con el teclado', async ({ page }) => {
  await page.setViewportSize({ width: 1366, height: 768 });
  await page.goto('/jardin-de-tinta.html');
  const boton = page.getByRole('button', { name: 'Proyectar en clase' });
  await boton.click();
  const d = page.locator('#proyeccion');
  await expect(d).toBeVisible();
  await expect(page.locator('.py-cuenta')).toHaveText('1 de 6');
  for (const [i, tecla] of ['ArrowRight', 'PageDown', 'ArrowDown', 'ArrowRight'].entries()) {
    await page.keyboard.press(tecla);
    await expect(page.locator('.py-cuenta')).toHaveText(`${i + 2} de 6`);
    const img = page.locator('.py-paso:not([hidden]) img');
    await expect(img).toBeVisible();
    const m = await img.evaluate(async e => { await e.decode(); return {
      nitida: e.naturalWidth >= e.offsetWidth * devicePixelRatio,
      cabe: document.getElementById('proyeccion').scrollHeight <= document.getElementById('proyeccion').clientHeight,
      letra: parseFloat(getComputedStyle(e.parentElement.querySelector('.py-pregunta')).fontSize) }; });
    expect(m.nitida && m.cabe).toBe(true);
    expect(m.letra).toBeGreaterThanOrEqual(26);
  }
  await page.keyboard.press('Home');
  await expect(page.locator('.py-cuenta')).toHaveText('1 de 6');
  await d.getByRole('button', { name: 'Salir' }).click();
  await expect(d).toBeHidden();
  await expect(boton).toBeFocused();
});
