// Legibilidad en pantallas estrechas y errores hallados en la revisión del móvil.
const { test, expect } = require('@playwright/test');
/* global CATALOGO, openFicha, renderDocenteSelector */

const listo = page => page.waitForFunction(() => typeof window.openQuizFor === 'function' && document.querySelector('.cat-card'));

for (const ancho of [320, 360]) {
  test(`a ${ancho} px no se corta ni se pisa el texto`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 760 });
    await page.goto('/recurso.html');
    await listo(page);
    const r = await page.evaluate(() => {
      document.querySelectorAll('.cur-panel').forEach(p => p.classList.add('active'));
      const vw = document.documentElement.clientWidth;
      const visible = e => e.checkVisibility() && e.getClientRects().length;
      const desborda = e => {
        const g = document.createRange(); g.selectNodeContents(e);
        return [...g.getClientRects()].some(q => q.right > e.getBoundingClientRect().right + 1);
      };
      return {
        pagina: document.documentElement.scrollWidth - vw,
        textos: [...document.querySelectorAll('.es-btn, .ac, .cur-table td, .mb-dec-tx, .ad-card, .hm-card')]
          .filter(e => visible(e) && (desborda(e) || e.getBoundingClientRect().right > vw + 1))
          .map(e => e.className + ' ' + e.textContent.trim().slice(0, 40)),
        etiquetas: [...document.querySelectorAll('.cur-table td')].filter(td => !td.dataset.label).length,
      };
    });
    expect(r).toEqual({ pagina: 0, textos: [], etiquetas: 0 });
  });
}

test('la ficha se abre por el principio y Tab no sale de ella', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto('/recurso.html');
  await listo(page);
  await page.evaluate(() => openFicha(document.querySelector('.cat-card')));
  await page.waitForTimeout(500);
  const estado = () => page.evaluate(() => {
    const m = document.getElementById('fichaModal');
    return [m.scrollTop, m.contains(document.activeElement)];
  });
  expect(await estado()).toEqual([0, true]);
  await expect(page.locator('#fichaModal .ficha-actions')).toBeInViewport();
  await page.keyboard.press('Shift+Tab');
  expect((await estado())[1]).toBe(true);
});

test('en las plantillas, las viñetas se numeran de derecha a izquierda', async ({ page }) => {
  await page.goto('/pagina-vacia.html');
  const mal = await page.evaluate(() => [...document.querySelectorAll('.pagina-vinetas')].flatMap((p, i) => {
    const v = [...p.querySelectorAll('.vineta')].filter(x => x.checkVisibility())
      .map(x => ({ n: +x.querySelector('.vineta-num').textContent, r: x.getBoundingClientRect() }));
    return v.flatMap(a => v.filter(b => b.n > a.n && (b.r.top < a.r.top - 2 || (Math.abs(b.r.top - a.r.top) < 2 && b.r.left > a.r.left)))
      .map(b => `${i + 1}: ${a.n}-${b.n}`));
  }));
  expect(mal).toEqual([]);
});

test('la presentación ocupa todo el ancho del móvil', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/deck-claustro.html');
  await expect(page.locator('deck-stage')).toHaveAttribute('no-rail', '');
  await expect(page.locator('.gira')).toBeVisible();
});

test('el selector docente respeta la etapa, nombra el propósito y no corta palabras', async ({ page }) => {
  await page.goto('/recurso.html');
  await listo(page);
  const mal = await page.evaluate(() => {
    const r = [], pon = (id, v) => { document.getElementById(id).value = v; };
    const de = s => [...document.getElementById(s).options].map(o => o.value);
    for (const n of de('docenteNivel')) for (const u of de('docenteUso')) for (const m of de('docenteMadurez')) {
      pon('docenteNivel', n); pon('docenteUso', u); pon('docenteMadurez', m); renderDocenteSelector();
      for (const c of document.querySelectorAll('#docenteResults .docente-card')) {
        const t = CATALOGO.find(x => x.titulo === c.querySelector('h4').textContent);
        const dd = [...c.querySelectorAll('dd')].map(x => x.textContent);
        const alt = CATALOGO.find(x => x.titulo === dd[3]);
        const donde = `${n}/${u}/${m} ${t.titulo}: `;
        if (!t.nivel.includes(n)) r.push(donde + 'otra etapa');
        if (/^\d*$/.test(c.querySelector('.docente-uso').textContent)) r.push(donde + 'sin propósito');
        if (!/[.…»)?!]$/.test(dd[0])) r.push(donde + 'texto cortado');
        if (alt && (alt.sensitive || !alt.nivel.split(' ').some(x => t.nivel.split(' ').includes(x)))) r.push(donde + 'alternativa ' + alt.titulo);
      }
    }
    return r.slice(0, 10);
  });
  expect(mal).toEqual([]);
});

for (const ancho of [320, 360, 1280]) {
  test(`el generador muestra enteros el bocadillo y la onomatopeya a ${ancho} px`, async ({ page }) => {
    await page.setViewportSize({ width: ancho, height: 800 });
    await page.goto('/recurso.html');
    await page.waitForSelector('.gen-onomato', { state: 'attached' });
    await page.evaluate(() => document.fonts.ready);
    const cortados = () => page.evaluate(() => ['.gen-bubble', '.gen-onomato'].filter(s => {
      const e = document.querySelector(s), v = (s === '.gen-bubble' ? e : e.closest('.gen-panel')).getBoundingClientRect();
      const g = document.createRange(); g.selectNodeContents(e);
      return [...g.getClientRects()].some(q => q.left < v.left - 1 || q.right > v.right + 1);
    }));
    expect(await cortados()).toEqual([]);
    await page.fill('#genOnomato', '¡CATAPLUUUM!');
    expect(await cortados()).toEqual([]);
  });
}

test('la portada ofrece tres tareas que llevan a su sección', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto('/recurso.html');
  await listo(page);
  const tareas = page.locator('.portada-tareas a');
  await expect(tareas).toHaveCount(3);
  await expect(tareas.first()).toBeInViewport();
  const orden = await page.evaluate(() => document.querySelector('.portada-tareas').getBoundingClientRect().top < document.querySelector('.portada-attribution').getBoundingClientRect().top);
  expect(orden).toBe(true);
  for (const id of ['selector-docente', 'situaciones', 'curriculo']) {
    await page.evaluate(() => window.scrollTo(0, 0));
    await page.locator(`.portada-tareas a[href="#${id}"]`).click();
    await page.waitForTimeout(1500);
    expect(await page.evaluate(i => Math.abs(document.getElementById(i).getBoundingClientRect().top) < 80, id), id).toBe(true);
    expect(page.url()).toContain('#' + id);
  }
});

test('el texto corrido va en redonda y no baja de 14 px', async ({ page }) => {
  await page.goto('/recurso.html');
  await listo(page);
  const mal = await page.evaluate(() => {
    document.querySelectorAll('.sa-panel, .cur-panel, .univ-panel').forEach(e => e.classList.add('active'));
    return [...document.querySelectorAll('.sa-block p, .sa-block li, .univ-card li, .itin-card li, .cur-table td, .rec-desc, .comp-desc, .celda-cautela, .decision-list dd')]
      .filter(e => e.checkVisibility() && e.textContent.trim().length > 60)
      .filter(e => { const g = getComputedStyle(e); return parseFloat(g.fontSize) < 14 || g.fontStyle === 'italic'; })
      .map(e => e.className + ' ' + e.textContent.trim().slice(0, 40));
  });
  expect(mal).toEqual([]);
});
