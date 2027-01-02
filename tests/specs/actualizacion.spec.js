const { test, expect } = require('@playwright/test');
const http = require('http'), fs = require('fs'), path = require('path');

/* Imita a GitHub Pages (memoria temporal de 10 minutos) y publica una versión nueva
   mientras el navegador ya tiene guardada la anterior. */
const RAIZ = path.resolve(__dirname, '../..');
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml' };

test.use({ serviceWorkers: 'allow' }); // las demás suites lo bloquean

test('quien ya visitó el recurso recibe la versión nueva en la primera visita, y sin conexión sigue abriendo', async ({ page, context }) => {
  test.setTimeout(90000);
  let marca = 'primera';
  const servidor = http.createServer((q, r) => {
    const nombre = decodeURIComponent(q.url.split('?')[0]);
    const f = path.join(RAIZ, nombre === '/' ? 'index.html' : nombre);
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let c = fs.readFileSync(f);
    if (nombre === '/recurso.html') c = c.toString().replace('<body', `<body data-publicacion="${marca}"`);
    if (nombre === '/sw.js') c = c + `\n// ${marca}`;
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    r.end(c);
  });
  await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
  const url = `http://localhost:${servidor.address().port}/recurso.html`;
  const publicacion = () => page.evaluate(() => document.body.dataset.publicacion);
  try {
    await page.goto(url);
    await page.evaluate(() => navigator.serviceWorker.ready.then(() => null));
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20000 }).toBe(true);
    expect(await publicacion()).toBe('primera');
    marca = 'segunda';
    await page.goto(url);
    expect(await publicacion()).toBe('segunda');
    await page.waitForTimeout(1500);
    await context.setOffline(true);
    await new Promise(ok => { servidor.closeAllConnections(); servidor.close(ok); });
    await page.goto(url);
    expect(await publicacion()).toBe('segunda');
  } finally { servidor.closeAllConnections(); servidor.close(() => {}); }
});

test('una lámina sustituida llega nueva tras la actualización, aunque la antigua siga en la caché del navegador', async ({ page }) => {
  test.setTimeout(90000);
  const LAMINA = '/img/gran-ola-jp1847-barca.jpg'; // no está en la descarga inicial del trabajador de servicio
  let edicion = 'antigua';
  const servidor = http.createServer((q, r) => {
    const nombre = decodeURIComponent(q.url.split('?')[0]);
    const f = path.join(RAIZ, nombre === '/' ? 'index.html' : nombre);
    if (!f.startsWith(RAIZ) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    let c = fs.readFileSync(f);
    if (nombre === LAMINA) c = edicion;
    if (nombre === '/sw.js') c = c.toString().replace(/manga-ulpgc-v[\d.]+/g, m => `${m}-${edicion}`);
    r.writeHead(200, { 'Content-Type': TIPOS[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    r.end(c);
  });
  await new Promise(ok => servidor.listen(0, '127.0.0.1', ok));
  const url = `http://localhost:${servidor.address().port}/recurso.html`;
  const lamina = () => page.evaluate(u => fetch(u).then(r => r.text()), LAMINA);
  const copias = () => page.evaluate(() => caches.keys());
  try {
    await page.goto(url);
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller), { timeout: 20000 }).toBe(true);
    expect(await lamina()).toBe('antigua');
    edicion = 'nueva';
    await page.goto(url);
    await expect.poll(async () => (await copias()).join(), { timeout: 20000 }).toMatch(/^[^,]*nueva$/);
    expect(await lamina()).toBe('nueva');
  } finally { servidor.closeAllConnections(); servidor.close(() => {}); }
});
