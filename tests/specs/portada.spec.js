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

test('la intro muestra cinco imágenes nítidas, dura unos 15 segundos y da paso a la portada', async ({ page }) => {
  test.setTimeout(60000);
  await page.goto('/index.html');
  const marco = page.frameLocator('#intro-card');
  await expect(marco.locator('.paso.ver img')).toBeVisible({ timeout: 4000 });
  const t0 = Date.now();
  const imgs = await marco.locator('img').evaluateAll(l => Promise.all(l.map(async i => {
    await i.decode(); return { nombre: i.src, d: i.naturalWidth / i.offsetWidth };
  })));
  expect(imgs.length).toBe(5);
  expect(imgs.filter(i => i.d < 1.95)).toEqual([]);
  await expect(page.locator('#intro-overlay')).toBeHidden({ timeout: 22000 });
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
