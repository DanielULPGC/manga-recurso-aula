const { test, expect } = require('@playwright/test');

test('sistema visual: tres familias, pocos tamaños y ningún texto diminuto', async ({ page }) => {
  await page.goto('/recurso.html');
  await page.waitForTimeout(2000);
  const d = await page.evaluate(() => {
    const familias = new Set(), tamanos = new Set(), menudos = [];
    const p = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n = p.nextNode(); n; n = p.nextNode()) {
      const e = n.parentElement;
      if (!n.data.trim() || !e.checkVisibility() || e.closest('script, style, svg')) continue;
      const g = getComputedStyle(e);
      familias.add(g.fontFamily.split(',')[0].replace(/["']/g, ''));
      tamanos.add(g.fontSize);
      if (parseFloat(g.fontSize) < 13) menudos.push(e.className + ' ' + n.data.trim().slice(0, 30));
    }
    return { familias: [...familias].sort(), tamanos: tamanos.size, menudos };
  });
  expect(d.familias).toEqual(['JetBrains Mono', 'Noto Serif JP', 'Shippori Mincho B1']);
  expect(d.tamanos).toBeLessThanOrEqual(22);
  expect(d.menudos).toEqual([]);
});

test('ninguna cursiva abierta contagia al resto de la página', async ({ page }) => {
  await page.goto('/recurso.html');
  const mal = await page.evaluate(() => [...document.querySelectorAll('em, i')].filter(e => e.querySelector('div, p, section, li, h2, h3')).map(e => e.textContent.trim().slice(0, 60)));
  expect(mal).toEqual([]);
});
