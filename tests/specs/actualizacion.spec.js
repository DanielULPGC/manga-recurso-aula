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
