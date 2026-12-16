// Teste das ferramentas no navegador (http e arquivo local): node testes/ferramentas.teste.js
const { chromium } = require('playwright');
const http = require('http'), fs = require('fs'), path = require('path');
const raiz = path.join(__dirname, '..');
const tipos = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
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
  const http_ = `http://localhost:${srv.address().port}/`;
  const b = await chromium.launch();
  for (const [modo, base] of [['http', http_], ['arquivo', 'file://' + raiz + '/']]) {
    const ctx = await b.newContext(); const p = await ctx.newPage();
    const erros = [], externos = [];
    p.on('console', m => m.type() === 'error' && erros.push(m.text()));
    p.on('pageerror', e => erros.push(e.message));
    p.on('request', q => { if (!q.url().startsWith(http_) && !q.url().startsWith('file://')) externos.push(q.url()); });

    // Portal -> cada ferramenta pelo cartão, e volta
    await p.goto(base + 'index.html');
    ok(await p.locator('a.cartao').count() === 12, `${modo}: 12 ferramentas disponíveis no portal`);
    ok(await p.locator('.marca img').evaluate(e => e.complete && e.naturalWidth === 180) && (await p.textContent('.marca')).includes('Dr. Túlio Castro'), `${modo}: ícone TC e nome no cabeçalho`);

    ok(await p.locator('a.cartao').evaluateAll(a => a.every(c => c.target === '_blank' && c.rel === 'noopener')), `${modo}: cartões abrem em nova aba`);
    // O cartão abre em nova aba: o clique real é conferido uma vez; depois o teste segue o endereço do cartão na mesma página.
    const [nova] = await Promise.all([p.context().waitForEvent('page'), p.click('a.cartao:has-text("Evolução clínica")')]);
    await nova.waitForLoadState();
    ok(nova.url().endsWith('ferramentas/evolucao-clinica/index.html') && p.url().endsWith('index.html') && await p.locator('.cartao').count() === 12, `${modo}: clique abre a ferramenta em outra aba e o portal continua aberto`);
    await nova.close();
    const abrir = async txt => p.goto(await p.locator(`a.cartao:has-text("${txt}")`).evaluate(a => a.href));

    // Nutrologia: caso fictício A (valores dos testes originais)
    await abrir('Calculadora nutrológica');
    ok(await p.locator('.logo-consultorio').evaluate(e => getComputedStyle(e).backgroundImage.includes('logo.png') && e.offsetWidth > 150), `${modo}: nutrologia — logo do consultório no cabeçalho`);
    await p.selectOption('#example', '0');
    ok((await p.textContent('#vet')).trim() === '2.036', `${modo}: nutrologia — caso A, VET 2.036 kcal`);
    ok((await p.textContent('#bmi')).trim() === '31,2', `${modo}: nutrologia — caso A, IMC 31,2`);
    ok((await p.inputValue('#summary')).includes('PROTEÍNA: 115,7 G/DIA'), `${modo}: nutrologia — resumo com proteína 115,7 g/dia`);
    // IMC alvo visível e com atalhos: caso A (1,65 m) com alvo 22 -> peso de referência 59,9 kg
    ok(await p.locator('#targetBMI').isVisible(), `${modo}: nutrologia — campo IMC alvo visível`);
    await p.click('[data-bmi="22"]');
    ok((await p.textContent('#ideal')).trim() === '59,9', `${modo}: nutrologia — IMC alvo 22 dá peso de referência 59,9 kg`);
    await p.click('[data-bmi="25"]');
    ok((await p.textContent('#ideal')).trim() === '68,1' && (await p.textContent('#vet')).trim() === '2.036', `${modo}: nutrologia — volta ao padrão 25 (68,1 kg; VET 2.036)`);
    // TMB da bioimpedância: caso A com 1.600 kcal -> GET 2.480, VET 2.108; em branco volta ao original
    await p.fill('#tmbMeasured', '1600');
    ok((await p.textContent('#tmb')).trim() === '1.600' && (await p.textContent('#get')).trim() === '2.480' && (await p.textContent('#vet')).trim() === '2.108', `${modo}: nutrologia — TMB da bioimpedância 1.600 dá GET 2.480 e VET 2.108`);
    ok((await p.inputValue('#summary')).includes('TMB (BIOIMPEDÂNCIA – VALOR INFORMADO): 1.600 KCAL/DIA'), `${modo}: nutrologia — resumo registra a TMB informada`);
    await p.fill('#tmbMeasured', '');
    ok((await p.textContent('#vet')).trim() === '2.036', `${modo}: nutrologia — TMB em branco volta a Mifflin (VET 2.036)`);
    // Hipertrofia: caso C (manutenção, GET 2.219) com +10% -> VET 2.441; botão Manutenção desfaz
    await p.selectOption('#example', '2');
    await p.click('[data-surplus="10"]');
    ok((await p.textContent('#vet')).trim() === '2.441' && (await p.textContent('#deficitKcal')).trim() === '+222' && (await p.textContent('#deficitLabel')).includes('Superávit'), `${modo}: nutrologia — hipertrofia +10% dá VET 2.441 (+222 kcal)`);
    await p.click('[data-deficit="0"]');
    ok((await p.textContent('#vet')).trim() === '2.219' && (await p.inputValue('#surplus')) === '0', `${modo}: nutrologia — Manutenção zera o superávit (VET 2.219)`);
    await p.click('a:has-text("Voltar à Central Clínica")');
    await p.waitForSelector('.cartao');
    ok(await p.locator('.cartao').count() === 12, `${modo}: nutrologia — link de retorno`);

    // Pediatria
    await abrir('Antiparasitários');
    ok(await p.locator('#disease option').count() > 5, `${modo}: pediatria — lista de parasitoses carregada`);
    ok(await p.locator('#refs li').count() >= 20, `${modo}: pediatria — referências listadas`);
    await p.goBack();

    // Menopausa
    await abrir('Menopausa');
    ok(await p.locator('#fields').evaluate(e => e.children.length > 0), `${modo}: menopausa — formulário montado`);
    ok(await p.locator('a[href*="abccardiol"]').count() === 1, `${modo}: menopausa — referências presentes`);

    ok(erros.length === 0, `${modo}: sem erros no console ${erros.join(' | ')}`);
    ok(externos.length === 0, `${modo}: nenhuma requisição externa ${externos.join(' | ')}`);
    ok((await ctx.cookies()).length === 0, `${modo}: nenhum cookie`);
    await ctx.close();
  }

  // Sem conexão: ferramentas abrem sem terem sido visitadas antes
  const ctx = await b.newContext(); const p = await ctx.newPage();
  await p.goto(http_); await p.evaluate(() => navigator.serviceWorker.ready); await p.waitForTimeout(800);
  await ctx.setOffline(true);
  await p.goto(http_ + 'ferramentas/calculadora-nutrologica/index.html');
  await p.selectOption('#example', '1');
  ok((await p.textContent('#vet')).trim() === '2.393', 'sem conexão: nutrologia calcula (caso B, VET 2.393)');
  await p.goto(http_ + 'ferramentas/antiparasitarios-pediatricos/index.html');
  ok(await p.locator('#disease option').count() > 5, 'sem conexão: pediatria abre');
  await p.goto(http_ + 'ferramentas/terapia-hormonal-menopausa/index.html');
  ok(await p.locator('#fields').evaluate(e => e.children.length > 0), 'sem conexão: menopausa abre');
  await ctx.close();

  if (process.env.CAPTURAS) {
    for (const [n, w] of [['desktop', 1280], ['celular', 390]]) {
      const pg = await b.newPage({ viewport: { width: w, height: 800 }, deviceScaleFactor: 2 });
      await pg.goto(http_); await pg.screenshot({ path: path.join(process.env.CAPTURAS, `portal-${n}.png`), fullPage: true });
      ok(await pg.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${n}: portal sem rolagem horizontal`);
    }
  }
  await b.close(); srv.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})();
