// Genera ficha_trabajo_manga.pdf a partir de ficha-trabajo-manga.html, en blanco.
// Uso, con un servidor local en marcha: cd tests && node ../tools/ficha-trabajo-pdf.cjs http://localhost:8123
const path = require('path');
const { chromium } = require(require.resolve('@playwright/test', { paths: [process.cwd()] }));
(async () => {
  const b = await chromium.launch({ channel: process.env.PW_CHANNEL || undefined });
  const p = await b.newPage();
  await p.goto(`${process.argv[2] || 'http://localhost:8123'}/ficha-trabajo-manga.html`);
  await p.evaluate(() => {
    document.querySelectorAll('input').forEach(i => { i.type = 'text'; i.value = ''; });
    document.querySelectorAll('select').forEach(s => { const i = document.createElement('input'); i.className = s.className; s.replaceWith(i); });
  });
  await p.evaluate(() => { const n = [...document.querySelectorAll('header p')].find(e => /Documento HTML accesible/.test(e.textContent)); if (n) n.remove(); });
  await p.pdf({ path: path.join(__dirname, '..', 'ficha_trabajo_manga.pdf'), preferCSSPageSize: true, format: 'A4', tagged: true });
  await b.close();
})();
