// Teste do portal: node testes/portal.teste.js  (requer Playwright)
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.webmanifest': 'application/manifest+json' };
const srv = http.createServer((q, r) => {
  let p = decodeURIComponent(q.url.split('?')[0]); if (p.endsWith('/')) p += 'index.html';
  const f = path.join(raiz, p);
  if (!f.startsWith(raiz) || !fs.existsSync(f)) { r.writeHead(404); return r.end(); }
  r.writeHead(200, { 'Content-Type': tipos[path.extname(f)] || 'application/octet-stream' }); r.end(fs.readFileSync(f));
});
let falhas = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) falhas++; };

(async () => {
  await new Promise(r => srv.listen(0, r));
  const url = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  const n = require(path.join(raiz, 'testes/cadastro.js'))();

  for (const [nome, alvo] of [['http', url], ['arquivo local (offline)', 'file://' + path.join(raiz, 'index.html')]]) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const erros = [], externos = [];
    p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    p.on('pageerror', e => erros.push(e.message));
    p.on('request', q => { if (!q.url().startsWith(url) && !q.url().startsWith('file://')) externos.push(q.url()); });
    await p.goto(alvo); await p.waitForTimeout(400);
    ok(await p.locator('.cartao').count() === n.total, `${nome}: ${n.total} cartões exibidos`);
    ok(await p.locator('.grupo h2').count() === n.especialidades, `${nome}: ${n.especialidades} especialidades`);
    ok(JSON.stringify(await p.locator('.subsecao').allTextContents()) === JSON.stringify(['Evolução', 'Clínica médica', 'Puericultura', 'Saúde da mulher']), `${nome}: subseções da UBS na ordem`);
    await p.fill('#busca', 'saude da mulher');
    ok(await p.locator('.cartao').count() === 3 && await p.locator('.subsecao').count() === 1, `${nome}: busca pela subseção`);
    await p.fill('#busca', 'ubs');
    ok(await p.locator('.cartao').count() === n.ubs, `${nome}: busca filtra por especialidade`);
    await p.fill('#busca', 'zzzz');
    ok(await p.locator('#vazio').isVisible(), `${nome}: aviso de busca sem resultado`);
    ok(erros.length === 0, `${nome}: sem erros no console ${erros.join(' | ')}`);
    ok(externos.length === 0, `${nome}: nenhuma requisição externa ${externos.join(' | ')}`);
    ok((await ctx.cookies()).length === 0 && await p.evaluate(() => localStorage.length + sessionStorage.length) === 0, `${nome}: nada armazenado (cookies/storage)`);
    await ctx.close();
  }

  // Uso sem conexão após a primeira visita (service worker)
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(url); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(500);
  await ctx.setOffline(true); await p.reload();
  ok(await p.locator('.cartao').count() === n.total, 'sem conexão: portal abre a partir da cópia local');
  ok(await p.locator('#estado-rede').isVisible(), 'sem conexão: indicador "Offline" visível');
  await ctx.close();

  // Celular: sem rolagem horizontal
  const m = await b.newPage({ viewport: { width: 360, height: 740 } });
  await m.goto(url);
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular (360px): sem rolagem horizontal');

  if (process.env.CAPTURAS) {
    await m.screenshot({ path: path.join(process.env.CAPTURAS, 'celular.png'), fullPage: true });
    const d = await b.newPage({ viewport: { width: 1280, height: 800 } });
    await d.goto(url); await d.screenshot({ path: path.join(process.env.CAPTURAS, 'desktop.png'), fullPage: true });
  }
  await b.close(); srv.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})();
