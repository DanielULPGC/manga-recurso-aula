// @ts-check
import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

/**
 * Contenido y accesibilidad: evita que vuelvan errores ya corregidos
 * (etapas y avisos, cuestionarios, rúbricas, apoyos, servicios externos).
 */
/* global CATALOGO, QUIZ_BANCO, generarRubricaLocal, _quizAutoGenerar, _lecturaAutoGenerar, filterByTitle */

const RECURSO = '/recurso.html';

test('ninguna obra con aviso 16+ o 18+ se ofrece antes de Bachillerato', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => CATALOGO
    .filter(t => /1[68]\+/.test(t.sens_label || '') && /infantil|primaria|secundaria/.test(t.nivel))
    .map(t => t.titulo));
  expect(malas).toEqual([]);
});

test('todas las fichas declaran una fuente externa', async ({ page }) => {
  await page.goto(RECURSO);
  const sin = await page.evaluate(() => CATALOGO
    .filter(t => !/^https?:/.test(t.revision_contenido?.fuente || ''))
    .map(t => t.titulo));
  expect(sin).toEqual([]);
});

test('los cuestionarios tienen cuatro opciones distintas, respuesta y explicación', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => {
    const malas = []; let n = 0;
    for (const [titulo, q] of Object.entries(QUIZ_BANCO)) {
      for (const [nivel, preguntas] of Object.entries(q.niveles || {})) {
        for (const p of preguntas) {
          n++;
          const ok = p.opciones?.length === 4 && new Set(p.opciones).size === 4 &&
            ([0, 1, 2, 3].includes(p.respuesta) || (p.respuesta === null && p.tipo === 'reflexion')) && // null: abierta
            p.explicacion?.length > 10;
          if (!ok) malas.push(`${titulo} · ${nivel}: ${p.p}`);
        }
      }
    }
    return { malas, n };
  });
  expect(r.n).toBeGreaterThan(500);
  expect(r.malas).toEqual([]);
});

test('cada situación de aprendizaje incluye rúbrica y apoyos', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => [...document.querySelectorAll('.sa-panel')].map(p => ({
    id: p.id,
    criterios: p.querySelectorAll('.sa-rubrica tbody tr').length,
    apoyos: p.querySelectorAll('.sa-apoyos tbody tr').length,
  })));
  expect(r).toHaveLength(5);
  for (const s of r) {
    expect(s.criterios, s.id).toBe(4);
    expect(s.apoyos, s.id).toBeGreaterThanOrEqual(6);
  }
});

test('los criterios citados existen en los currículos de Canarias', async ({ page }) => {
  await page.goto(RECURSO);
  const texto = id => page.locator(`#sa-${id} .sa-two-col li strong`).evaluateAll(
    els => els.map(e => e.textContent).filter(x => /\d\.\d/.test(x)).join(' | '));
  const nums = s => s.match(/\d+\.\d/g) || [];
  // Decreto 196/2022, Comunicación y Representación de la Realidad, 2.º ciclo
  const inf = { 1: 4, 2: 3, 3: 8, 4: 5, 5: 8 };
  const i = nums(await texto('sa1'));
  expect(i.length).toBeGreaterThanOrEqual(8);
  for (const n of i) { const [c, k] = n.split('.').map(Number); expect(k, n).toBeLessThanOrEqual(inf[c] ?? 0); }
  // Decreto 211/2022, tercer ciclo
  const p = await texto('sa2');
  const lengua = ['1.1', '2.1', '3.1', '3.2', '4.1', '4.2', '5.1', '6.1', '7.1', '7.2', '8.1', '8.2', '9.1', '9.2', '10.1'];
  expect(nums(p).length).toBeGreaterThanOrEqual(7);
  for (const n of nums(p)) expect(lengua, n).toContain(n);
  // Decreto 30/2023: criterios comunes a los dos cursos de cada situación
  const rango = (o) => Object.entries(o).flatMap(([c, k]) => Array.from({ length: k }, (_, i) => `${c}.${i + 1}`));
  const LENGUA = rango({ 1: 2, 2: 2, 3: 2, 4: 2, 5: 1, 6: 1, 7: 1, 8: 3, 9: 3, 10: 2 });
  const EXISTE = {
    'Lengua': LENGUA,
    'Plástica': rango({ 1: 1, 2: 2, 3: 2, 4: 2, 5: 2, 6: 2, 7: 1, 8: 2 }),
    'Historia': rango({ 1: 3, 2: 2, 3: 3, 5: 2, 6: 2, 7: 2, 9: 1 }),
    'Filosofía': rango({ 1: 1, 2: 1, 3: 2, 4: 1, 5: 1, 6: 2, 7: 1, 8: 1, 9: 1 }),
    'Tecnología e Ingeniería II': rango({ 1: 2, 2: 2, 3: 1, 4: 5, 5: 2, 6: 1 }),
    'Historia de la Filosofía': rango({ 1: 2, 2: 1, 3: 1, 4: 1, 5: 1, 6: 1, 7: 1 }),
  };
  for (const id of ['sa3', 'sa4', 'sa5']) {
    const citas = (await texto(id)).split(/ \| |; /);
    expect(citas.length, id).toBeGreaterThanOrEqual(6);
    for (const c of citas) {
      const materia = c.match(/^[^\d]+/)[0].trim();
      for (const n of nums(c)) expect(EXISTE[materia] ?? [], `${id}: ${c}`).toContain(n);
    }
  }
});

test('el generador de rúbricas usa la escala de cada etapa y no inserta HTML', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => [...document.getElementById('rubricaNivel').options].map(o => {
    const d = document.createElement('div');
    d.innerHTML = generarRubricaLocal('<img src=x>', o.value, ['CCL', 'CC']);
    return { etapa: o.value, base: d.querySelectorAll('thead th')[2].textContent, img: d.querySelectorAll('img').length };
  }));
  expect(r.find(x => /Infantil/.test(x.etapa)).base).toBe('Adecuado');
  expect(r.find(x => /Primaria/.test(x.etapa)).base).toBe('Suficiente / Bien');
  expect(r.every(x => x.img === 0)).toBe(true);
});

test('no quedan servicios de IA ni solicitudes de claves', async ({ page }) => {
  await page.goto(RECURSO);
  const csp = await page.locator('meta[http-equiv="Content-Security-Policy"]').getAttribute('content');
  expect(csp).not.toMatch(/anthropic|generativelanguage/);
  await expect(page.locator('input[type="password"], #asistPanel')).toHaveCount(0);
});

for (const [nombre, abrir, selector] of [
  ['rúbrica', "openRubricaFor('Pluto'); generarRubrica()", '#rubricaModal'],
  ['cuestionario', "openQuizFor('Pluto', 'ciencia', 'bachillerato')", '#quizModal'],
  ['lectura', "openLecturaFor('Pluto', 'ciencia', 'bachillerato')", '#lecturaModal'],
  ['vitrina', () => openVitrina(document.querySelector('#tl .card[data-titulo="Death Note Edición integral"]')), '#vitrineDrawer'],
  ['detalle del catálogo', () => openCatDetail(document.querySelector('.cat-card')), '#vitrineDrawer'],
  ['vocabulario', () => openVocabTest(), '#vocabModal'],
]) {
  test(`ventana de ${nombre}: contraste suficiente también con el sistema en modo oscuro`, async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'dark' });
    await page.goto(RECURSO);
    await page.waitForFunction(() => typeof window.openQuizFor === 'function');
    await page.evaluate(abrir);
    await expect(page.locator(selector)).toBeVisible();
    await page.waitForTimeout(600);
    const { violations } = await new AxeBuilder({ page }).include(selector).withRules(['color-contrast']).analyze();
    expect(violations.flatMap(v => v.nodes.map(n => n.target.join(' ')))).toEqual([]);
  });
}

for (const pagina of ['/index.html', RECURSO, '/manual-docente.html', '/ficha-trabajo-manga.html']) {
  test(`accesibilidad automática (WCAG 2.1 AA) · ${pagina}`, async ({ page }) => {
    await page.goto(pagina);
    await page.waitForTimeout(3000);
    const { violations } = await new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']).analyze();
    expect(violations.map(v => `${v.id} (${v.nodes.length})`)).toEqual([]);
  });
}

for (const pagina of [RECURSO, '/jardin-de-tinta.html']) {
  test(`todas las imágenes locales cargan · ${pagina}`, async ({ page, request }) => {
    await page.goto(pagina);
    const rutas = await page.locator('img[src^="img/"]').evaluateAll(l => [...new Set(l.map(i => i.getAttribute('src')))]);
    expect(rutas.length).toBeGreaterThan(0);
    for (const r of rutas) expect((await request.get('/' + r)).status(), r).toBe(200);
  });
}

test('la respuesta correcta no se delata por su longitud', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => {
    const r = [];
    for (const [titulo, q] of Object.entries(QUIZ_BANCO)) {
      for (const preguntas of Object.values(q.niveles || {})) {
        for (const p of preguntas) {
          if (p.respuesta === null) continue;
          const largo = p.opciones.map(o => o.length);
          const correcta = largo[p.respuesta];
          const resto = largo.filter((_, i) => i !== p.respuesta);
          const media = resto.reduce((a, b) => a + b, 0) / resto.length;
          // Los nombres muy cortos (París, El yo) no dan pistas.
          if (Math.max(...largo) >= 15 && (correcta / media > 1.3 || correcta / media < 0.7)) r.push(`${titulo}: ${p.p}`);
        }
      }
    }
    return r;
  });
  expect(malas).toEqual([]);
});

test('la tabla, los itinerarios y el índice LOMLOE solo citan obras del catálogo', async ({ page }) => {
  await page.goto(RECURSO);
  const fuera = await page.evaluate(() => {
    const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    // Con espacios a los lados se comparan palabras enteras: «gon» no vale para «dragon ball».
    const fondo = CATALOGO.map(t => ` ${n(t.titulo)} `);
    const citadas = [...document.querySelectorAll('.cur-title, .comp-title-chip, .cx-obra b')].flatMap(e => e.textContent.split('→'));
    document.querySelectorAll('.univ-titles, .itin-titles').forEach(e => {
      const c = e.cloneNode(true); c.querySelector('strong')?.remove();
      citadas.push(...c.textContent.split('·'));
    });
    const ajenas = /^(choju giga|pendiente aun no hay)/; // rollos medievales y avisos, no son títulos
    return citadas.map(s => n(s.replace(/\(.*?\)|vol\. ?\d+/g, ''))).filter(s => s && !ajenas.test(s) &&
      !fondo.some(t => t.includes(` ${s} `) || ` ${s} `.includes(t)));
  });
  expect(fuera).toEqual([]);
});

test('las guías automáticas no piden experiencias personales', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => {
    const r = new Set();
    for (const t of CATALOGO) for (const nivel of ['primaria', 'secundaria', 'bachillerato', 'universidad']) {
      const g = _lecturaAutoGenerar(t, nivel);
      if (!g) continue;
      for (const q of [...g.antes, ...g.durante, ...g.despues, g.visual]) {
        if (/has vivido|has sentido|te ha pasado|hayas enfrentado|undefined/i.test(q)) r.add(q);
      }
    }
    return [...r];
  });
  expect(malas).toEqual([]);
});

test('ninguna obra 16+ o 18+ de la línea del tiempo se propone para Secundaria', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => [...document.querySelectorAll('#tl .card')]
    .filter(c => /1[68]\+/.test(c.dataset.tip || '') && /primaria|secundaria/.test(c.dataset.nivel || ''))
    .map(c => c.querySelector('.ct').textContent));
  expect(malas).toEqual([]);
});

test('los cuestionarios automáticos ofrecen descripciones distintas y comparables', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => {
    const malas = []; let n = 0;
    for (const t of CATALOGO) {
      const q = _quizAutoGenerar(t.titulo, 'bachillerato', t.uso);
      if (!q) continue;
      n++;
      const largo = q[0].opciones.map(o => o.length);
      const media = (largo[1] + largo[2] + largo[3]) / 3;
      if (new Set(q[0].opciones).size !== 4 || largo[0] / media > 1.3 || largo[0] / media < 0.7) malas.push(t.titulo);
      if (q.slice(1).some(p => p.respuesta !== null)) malas.push(`${t.titulo}: abierta con respuesta fija`);
    }
    return { n, malas };
  });
  expect(r.malas).toEqual([]);
  expect(r.n).toBeGreaterThan(280);
});

test('los botones con título llevan solo a esa obra', async ({ page }) => {
  await page.goto(RECURSO);
  for (const titulo of ['Gon', 'Arte', 'Autobiografía']) {
    await page.evaluate(t => filterByTitle(t), titulo);
    await expect(page.locator('.cat-card.search-match .cat-title')).toHaveText([titulo]);
  }
});

test('ninguna página muestra restos de código', async ({ page }) => {
  for (const ruta of ['/recurso.html', '/manual-docente.html', '/deck-claustro.html', '/jardin-de-tinta.html']) {
    await page.goto(ruta);
    expect(await page.evaluate(() => document.body.innerText), ruta).not.toMatch(/-->|<!--|═{4,}|\bundefined\b/);
  }
});

test('la nota «no está en el catálogo» de la línea del tiempo es cierta', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => {
    const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/ou/g, 'o');
    const fondo = CATALOGO.map(t => n(`${t.titulo} ${t.autor}`));
    return [...document.querySelectorAll('#tl .card')].filter(c => /no está en el catálogo/.test(c.textContent))
      .filter(c => {
        const titulo = n(c.querySelector('.ct').textContent);
        const autor = n(c.querySelector('.ca').textContent).split(/[,/·]/)[0].trim();
        return fondo.some(f => f.includes(titulo) || new RegExp(`\\b${autor}\\b`).test(f));
      }).map(c => c.querySelector('.ct').textContent);
  });
  expect(malas).toEqual([]);
});

test('una obra con aviso 13+ o superior no se ofrece en Primaria', async ({ page }) => {
  await page.goto(RECURSO);
  const malas = await page.evaluate(() => CATALOGO
    .filter(t => /1[3-8]\+/.test(t.sens_label || '') && /infantil|primaria/.test(t.nivel))
    .map(t => t.titulo));
  expect(malas).toEqual([]);
});

test('no vuelven los enlaces externos retirados y ninguno se repite en Recursos', async ({ page }) => {
  await page.goto(RECURSO);
  const urls = await page.locator('.rec-link').evaluateAll(as => as.map(a => a.getAttribute('href')));
  const rotos = /theteachco|manga-ikkyu-san|manga-ghost-house|omusubi-activity|pixton\.com\/school|updates\/new_chapter/;
  expect(urls.filter(u => rotos.test(u))).toEqual([]);
  expect(urls.filter((u, i) => urls.indexOf(u) !== i)).toEqual([]);
});

test('la prueba de vocabulario no muestra la respuesta y cubre todo el glosario', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => {
    openVocabTest();
    _vocabState.questions = [...GLOSARIO_PRONUNCIACIONES];
    _vocabRender();
    const ids = [...document.querySelectorAll('#glosario .ac > b')].map(b => b.id);
    const malas = [];
    for (let k = 0; k < GLOSARIO_PRONUNCIACIONES.length; k++) {
      const q = _vocabState.questions[_vocabState.current];
      const zona = document.querySelector('.vocab-question');
      const visto = zona.textContent + [...zona.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')).join(' ');
      const palabras = visto.toLowerCase().split(/[^\p{L}-]+/u);
      if (q.romaji.toLowerCase().split(/[ ,]+/).some(w => palabras.includes(w))) malas.push(q.label);
      document.querySelector('.vocab-opt-btn').click();
      document.querySelector('.vocab-next').click();
    }
    return { malas, sinVoz: ids.filter(i => !GLOSARIO_PRONUNCIACIONES.some(g => g.id === i)), fin: !!document.querySelector('.vocab-result') };
  });
  expect(r).toEqual({ malas: [], sinVoz: [], fin: true });
});

test('la vitrina solo ofrece ficha y préstamo para obras del fondo', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => {
    const malas = [];
    document.querySelectorAll('#tl .card[data-vitrina]').forEach(c => {
      openVitrina(c);
      const obra = _obraDeTarjeta(c);
      const ver = id => document.getElementById(id).style.display !== 'none';
      if (ver('vitrineOpacLink') !== !!obra || ver('vitrineActions') !== !!obra) malas.push(c.textContent.trim());
      if (/no está en el catálogo/.test(c.textContent) && obra) malas.push(c.textContent.trim());
    });
    const ct = [...document.querySelectorAll('#tl .card[data-titulo]')];
    return { malas, sinObra: ct.filter(c => !_obraDeTarjeta(c)).map(c => c.dataset.titulo), n: ct.length };
  });
  expect(r).toEqual({ malas: [], sinObra: [], n: 8 });
});

test('la página no solicita nada a servidores externos', async ({ page, baseURL }) => {
  const fuera = [];
  page.on('request', r => { if (/^https?:/.test(r.url()) && !r.url().startsWith(new URL(baseURL).origin)) fuera.push(r.url()); });
  await page.goto(RECURSO);
  await page.evaluate(() => openCatDetail(document.querySelector('.cat-card')));
  await page.waitForTimeout(500);
  expect(fuera).toEqual([]);
});

test('textos: capítulos numerados, citas con referencia y obras de Primaria adecuadas a la etapa', async ({ page }) => {
  await page.goto(RECURSO);
  await page.waitForFunction(() => document.querySelector('.cat-card'));
  const r = await page.evaluate(() => {
    const texto = document.body.textContent;
    const refs = document.querySelector('#porque').textContent;
    const sinRef = [['Patall et al., 2008', 'Patall, E. A.'], ['Fernandes et al., 2018', 'Fernandes, M. A.'], ['Solé, 1992', 'Solé, I. (1992)'], ['Cohn, 2013', 'Cohn, N. (2013)']]
      .filter(([cita, ref]) => texto.includes(cita) && !refs.includes(ref)).map(x => x[0]);
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f¡!¿?]/g, '').toLowerCase().trim();
    const primaria = [...document.querySelectorAll('.cat-card')].filter(c => /primaria/.test(c.dataset.nivel)).map(c => norm(c.querySelector('.cat-title').textContent));
    const dudosas = [];
    document.querySelectorAll('#itinerarios .itin-card').forEach(c => {
      const pie = c.textContent.split('Títulos del fondo')[1] || '';
      pie.replace(/Marcar como trabajado.*/s, '').replace(/\([^)]*\)|\. Además.*/gs, '').split(' · ').forEach(t => {
        const n = norm(t);
        if (!n) return;
        if (!primaria.some(x => x.startsWith(n.slice(0, 12)))) dudosas.push(t.trim());
      });
    });
    return { cero: texto.includes('Capítulo 00'), sinRef, dudosas };
  });
  expect(r).toEqual({ cero: false, sinRef: [], dudosas: [] });
});

test('los itinerarios citan competencias específicas y los recorridos, obras activas del fondo', async ({ page }) => {
  await page.goto(RECURSO);
  await page.waitForFunction(() => document.querySelector('.cat-card'));
  const r = await page.evaluate(() => {
    // Con número salvo en el área propia de Canarias, que se cita junto a otra numerada.
    const sinCE = [...document.querySelectorAll('#itinerarios .itin-card')]
      .filter(c => !/Conexión LOMLOE:.*competencias? específicas? \d/s.test(c.textContent)).map(c => c.querySelector('h3').textContent);
    const norm = t => t.normalize('NFD').replace(/[\u0300-\u036f¡!¿?★:.,]/g, '').replace(/\s+/g, ' ').toLowerCase().trim();
    const activas = CATALOGO.filter(t => t.niveles.length).map(t => norm(t.titulo));
    const ajenas = [...document.querySelectorAll('.univ-titles')].flatMap(c =>
      c.textContent.replace('Títulos del fondo', '').replace(/\([^)]*\)|vol\. 1/g, '').split(' · ').map(norm)
        .filter(n => n && !activas.some(a => a.startsWith(n.slice(0, 8)))));
    return { sinCE, ajenas };
  });
  expect(r).toEqual({ sinCE: [], ajenas: [] });
});

test('la tabla curricular indica área y competencia en Primaria, y el índice recoge las ocho competencias clave', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => ({
    sinCompetencia: [...document.querySelectorAll('#cur-c1 .cur-table tr')].slice(1)
      .filter(tr => !/, C\d/.test(tr.cells[0].textContent)).map(tr => tr.cells[0].textContent),
    claves: [...new Set([...document.querySelectorAll('.comp-key')].map(e => e.textContent.trim()))].sort(),
  }));
  expect(r).toEqual({ sinCompetencia: [], claves: ['CC', 'CCEC', 'CCL', 'CD', 'CE', 'CP', 'CPSAA', 'STEM'] });
});

test('cada obra de la tabla curricular se cita en una etapa de su ficha', async ({ page }) => {
  await page.goto(RECURSO);
  const mal = await page.evaluate(() => {
    const n = s => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim();
    const r = [];
    document.querySelectorAll('#cur-c1, #cur-c2, #cur-c3, #cur-c4, #cur-c5, #cur-c6').forEach(p => p.querySelectorAll('tr').forEach(tr => {
      if (tr.cells[0].tagName === 'TH') return;
      const nivel = tr.cells[1].textContent;
      const etapas = [/Prim/.test(nivel) && 'Primaria', /ESO/.test(nivel.replace(/\(.*\)/, '')) && 'Secundaria', /Bach/.test(nivel) && 'Bachillerato'].filter(Boolean);
      tr.cells[2].innerHTML.split(/<br\s*\/?>/).forEach(html => {
        const d = document.createElement('div'); d.innerHTML = html;
        const t = d.querySelector('.cur-title'); if (!t) return;
        const pide = /solo Bach/.test(d.textContent) ? ['Bachillerato'] : /solo ESO/.test(d.textContent) ? ['Secundaria'] : etapas;
        if (!pide.length) return; // Infantil: páginas elegidas, sin etapa en la ficha
        t.textContent.split('/').forEach(x => {
          const q = n(x.replace(/\(.*?\)/g, ''));
          const obras = CATALOGO.filter(o => ` ${n(o.titulo)} `.includes(` ${q} `));
          if (obras.length && !obras.some(o => pide.some(e => o.niveles.includes(e)))) r.push(`${x.trim()}: ${nivel}`);
          else if (obras.length) pide.filter(e => !obras.some(o => o.niveles.includes(e))).forEach(e => r.push(`${x.trim()}: falta ${e} (${nivel})`));
        });
      });
    }));
    return r;
  });
  expect(mal).toEqual([]);
});

test('los paneles con materias de Bachillerato enlazan su currículo oficial', async ({ page }) => {
  await page.goto(RECURSO);
  const n = await page.evaluate(() => ['c2', 'c3', 'c4', 'c5'].map(c =>
    document.querySelectorAll(`#cur-${c} .cur-oficial a[href$="_BACH.pdf"]`).length));
  expect(n).toEqual([1, 3, 3, 4]);
});

test('la tabla cita criterios o saberes y no remite al currículo estatal', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => ({
    filas: document.querySelectorAll('#curriculo .cur-table .cur-saber').length,
    estatal: document.querySelectorAll('#curriculo a[href*="educagob"]').length,
    tutoria: /no tiene criterios propios/.test(document.querySelector('#cur-c6').textContent),
  }));
  expect(r).toEqual({ filas: 47, estatal: 0, tutoria: true });
});

test('los recorridos universitarios dan ejemplos de asignaturas y no citan las inexistentes', async ({ page }) => {
  await page.goto(RECURSO);
  const r = await page.evaluate(() => {
    const encaja = [...document.querySelectorAll('.univ-card')].map(c =>
      [...c.querySelectorAll('li')].find(li => /^Dónde encaja \(ejemplos\)/.test(li.textContent.trim()))?.textContent || '');
    return {
      vacios: encaja.filter(t => !t).length,
      malos: encaja.filter(t => /Animación Sociocultural|Trabajo con Personas Mayores|Orientación y convivencia|Educación intercultural|Tutoría en Infantil|Localización de Productos|Ética de la Traducción|Didáctica del Inglés|Historia de la Memoria|Cultura Angloamericana/.test(t)),
      provisional: /dirección de la cita es provisional/.test(document.getElementById('como-citar').textContent),
    };
  });
  expect(r).toEqual({ vacios: 0, malos: [], provisional: true });
});

test('el cuadro de evidencia cita sus fuentes y no oculta los resultados en contra', async ({ page }) => {
  await page.goto('/recurso.html');
  const filas = page.locator('#evidencia tbody tr');
  await expect(filas).toHaveCount(4);
  for (const i of [0, 1, 2]) await expect(filas.nth(i).locator('a[href^="https://doi.org/"]').first()).toBeAttached();
  await expect(filas.nth(0)).toContainText('0,45');
  await expect(filas.nth(2)).toContainText('Sin demostrar');
  for (const ancla of await page.locator('#evidencia a[href^="#"]').evaluateAll(l => l.map(a => a.getAttribute('href')))) await expect(page.locator(ancla)).toHaveCount(1);
  // Segundo cuadro: valor social y académico, con el tipo de trabajo declarado.
  const social = page.locator('#valor-social');
  await expect(social.locator('tbody tr')).toHaveCount(6);
  for (const i of [0, 1, 2, 3]) await expect(social.locator('tbody tr').nth(i).locator('a[href^="https://doi.org/"]').first()).toBeAttached();
  await expect(social.locator('.evidencia-nota')).toContainText('No miden cuánto aprende');
  await expect(page.locator('#referencias-marco')).toContainText('Giner Monfort, J. (2021)');
});

test('Raíces sigue el orden de las fechas, sin láminas repetidas', async ({ page }) => {
  await page.goto('/recurso.html');
  const d = await page.evaluate(() => {
    const raiz = document.getElementById('raices');
    return {
      indice: [...raiz.querySelectorAll('.raices-indice a')].map(a => a.getAttribute('href').slice(1)),
      fechas: [...raiz.querySelectorAll('.raices-indice b')].map(b => Number(b.textContent)),
      paradas: [...raiz.querySelectorAll('.raiz')].map(x => x.id),
      anios: [...raiz.querySelectorAll('.raiz-fecha')].map(x => Number(x.textContent.match(/\d{4}/)[0])),
      laminas: [...raiz.querySelectorAll('img')].map(i => i.getAttribute('src')),
    };
  });
  expect(d.paradas).toHaveLength(12);
  expect(d.indice).toEqual(d.paradas);
  expect(d.fechas).toEqual([...d.fechas].sort((a, b) => a - b));
  expect(d.anios).toEqual(d.fechas);
  expect(new Set(d.laminas).size).toBe(d.laminas.length);
  // Los enlaces antiguos siguen llevando a su parada.
  for (const id of ['censura-edo', 'entregas-1849', 'color-shiranui']) {
    await page.goto('about:blank');
    await page.goto('/recurso.html#' + id);
    await expect(page.locator('#' + id + ' h4')).toBeInViewport({ timeout: 8000 });
  }
  await page.click('.raices-indice a[href="#globos-1923"]');
  await expect(page.locator('#globos-1923 h4')).toBeInViewport();
});

test('las láminas de Raíces se ven nítidas en móvil y en escritorio', async ({ page }) => {
  for (const ancho of [390, 800, 1280]) {
    await page.setViewportSize({ width: ancho, height: 844 });
    await page.goto('/recurso.html');
    const flojas = await page.evaluate(() => Promise.all([...document.querySelectorAll('#raices img')].map(async i => {
      i.loading = 'eager';
      await i.decode();
      const c = i.getBoundingClientRect();
      const escala = getComputedStyle(i).objectFit === 'cover'
        ? Math.max(c.width / i.naturalWidth, c.height / i.naturalHeight) : c.width / i.naturalWidth;
      return 1 / escala < 1.95 ? i.getAttribute('src') + ' ' + (1 / escala).toFixed(2) : '';
    })).then(l => l.filter(Boolean)));
    expect(flojas, 'ancho ' + ancho).toEqual([]);
  }
});

test('la gran ola es el ejemplar de época, a buen tamaño y con su museo', async ({ page }) => {
  for (const [url, pie] of [
    ['/recurso.html', '.mb-art-plate .mb-cartela'],
    ['/jardin-de-tinta.html', '.estampa figcaption'],
    ['/intro/card.html', ''],
  ]) {
    await page.goto(url);
    const olas = await page.evaluate(() => Promise.all([...document.querySelectorAll('img[src$="gran-ola-jp1847.jpg"]')].map(async i => {
      i.loading = 'eager';
      await i.decode();
      return [i.naturalWidth, i.naturalHeight, Number(i.getAttribute('width') || 1920)];
    })));
    expect(olas.length, url).toBeGreaterThan(0);
    for (const o of olas) expect(o, url).toEqual([1920, 1291, 1920]);
    if (pie) await expect(page.locator(pie).first()).toContainText('Museo Metropolitano de Arte, Nueva York');
  }
});

test('la nota bajo la gran ola se lee sobre el fondo oscuro', async ({ page }) => {
  for (const url of ['/recurso.html']) {
    await page.goto(url);
    const claro = await page.locator('.mb-art-note').first().evaluate(e => {
      const [r, g, b] = getComputedStyle(e).color.match(/[\d.]+/g).map(Number);
      return (r + g + b) / 3;
    });
    expect(claro, url).toBeGreaterThan(200);
  }
});

test('«Una página, leída en clase» usa una página real, nítida, con fuente y continuación', async ({ page }) => {
  for (const ancho of [390, 1280]) {
    await page.setViewportSize({ width: ancho, height: 844 });
    await page.goto('/recurso.html');
    const caso = page.locator('#caso');
    await expect(caso.locator('svg')).toHaveCount(0);
    await expect(caso.locator('figcaption').first()).toContainText('1926');
    await expect(caso.locator('figcaption a[href="https://doi.org/10.11501/1717943"]')).toHaveCount(1);
    await expect(caso.locator('.mb-qa > li')).toHaveCount(9);
    // La continuación está oculta hasta que el grupo ha hecho sus hipótesis.
    const sigue = page.locator('#caso-siguiente');
    await expect(sigue.locator('img')).toBeHidden();
    await sigue.locator('summary').click();
    await expect(sigue.locator('img')).toBeVisible();
    const flojas = await caso.locator('img').evaluateAll(l => Promise.all(l.map(async i => {
      i.loading = 'eager'; await i.decode();
      return i.naturalWidth / i.getBoundingClientRect().width;
    })));
    expect(Math.min(...flojas), 'ancho ' + ancho).toBeGreaterThan(1.95);
  }
});

test('la antigua página suelta de la Parte I lleva al recurso', async ({ page }) => {
  await page.goto('/parte-i-marco.html');
  await page.waitForURL('**/recurso.html#parte-i');
  await expect(page.locator('#parte-i')).toBeVisible();
});

test('los enlaces del texto comparten color, van subrayados y se leen sobre su fondo', async ({ page }) => {
  await page.goto('/recurso.html');
  const r = await page.evaluate(() => {
    document.querySelectorAll('details').forEach(d => { d.open = true; });
    const num = c => c.match(/[\d.]+/g).map(Number);
    const lum = ([r, g, b]) => [r, g, b].map(v => v / 255).map(v => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)).reduce((t, v, i) => t + v * [0.2126, 0.7152, 0.0722][i], 0);
    const fondo = e => {
      const capas = [];
      for (let b = e; b; b = b.parentElement) { const c = num(getComputedStyle(b).backgroundColor); capas.push(c); if (c.length < 4) break; }
      let f = capas.pop().slice(0, 3);
      while (capas.length) { const c = capas.pop(); const a = c[3] ?? 1; f = f.map((v, i) => v * (1 - a) + c[i] * a); }
      return f;
    };
    const malos = [];
    const colores = new Set();
    for (const a of document.querySelectorAll('p a, li a, td a, dd a, figcaption a')) {
      const s = getComputedStyle(a);
      if (!a.textContent.trim()) continue;
      if (s.color === 'rgb(0, 0, 238)') malos.push('azul: ' + a.textContent.trim());
      if (s.color !== 'rgb(139, 26, 26)') continue;
      colores.add(s.color);
      const [x, y] = [lum(num(s.color)), lum(fondo(a))].sort((m, n) => n - m);
      if ((x + 0.05) / (y + 0.05) < 4.5) malos.push('contraste: ' + a.textContent.trim());
      if (!s.textDecorationLine.includes('underline') && !a.closest('nav, .mb-toc, .raices-indice')) malos.push('sin subrayar: ' + a.textContent.trim());
    }
    return { malos, colores: [...colores] };
  });
  expect(r.malos).toEqual([]);
  expect(r.colores).toEqual(['rgb(139, 26, 26)']);
});

test('la anatomía se señala sobre una doble página real y cada término resalta su zona', async ({ page }) => {
  for (const ancho of [390, 1280]) {
    await page.setViewportSize({ width: ancho, height: 844 });
    await page.goto('/recurso.html');
    const a = page.locator('#anatomia .anat-real');
    await expect(a.locator('figcaption')).toContainText('1926');
    for (const z of ['a', 'b', 'c', 'd', 'e', 'f']) {
      await a.locator(`label[data-zh="${z}"]`).click({ position: { x: 20, y: 20 } });
      await expect(a.locator(`.pz[data-zone="${z}"]`)).toHaveCSS('opacity', '1');
      await expect.poll(() => a.locator(`li[data-z="${z}"] .lg-desc`).evaluate(e => e.clientHeight >= e.scrollHeight - 1 && e.clientHeight > 20), { message: z }).toBe(true);
    }
    const densidad = await a.locator('img').evaluate(async i => { i.loading = 'eager'; await i.decode(); return i.naturalWidth / i.getBoundingClientRect().width; });
    expect(densidad).toBeGreaterThan(1.95);
  }
});

test('manual y presentación señalan los seis elementos con las mismas letras que su lista', async ({ page }) => {
  for (const ruta of ['/manual-docente.html', '/deck-claustro.html']) {
    await page.goto(ruta);
    expect(await page.evaluate(() => [...document.querySelectorAll('.anat-capa text')].map(e => e.textContent))).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(await page.evaluate(() => [...document.querySelectorAll('.anat-leg-mark')].map(e => e.textContent))).toEqual(['A', 'B', 'C', 'D', 'E', 'F']);
    expect(await page.locator('.anat-lamina img').first().evaluate(async i => { await i.decode(); return i.naturalWidth; })).toBe(1920);
    await expect(page.locator('.anat-cred').first()).toContainText('1926');
  }
});
