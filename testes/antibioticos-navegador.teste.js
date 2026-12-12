// Teste de navegador da calculadora de antibióticos: node testes/antibioticos-navegador.teste.js
// Abre a página direto do arquivo (file://), sem servidor nem internet. Dados fictícios.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, '../ferramentas/antibioticos-pediatria/index.html');
let falhas = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) falhas++; };

(async () => {
  const b = await chromium.launch();
  const p = await (await b.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const externos = [], erros = [];
  p.on('request', q => { if (!q.url().startsWith('file://')) externos.push(q.url()); });
  p.on('pageerror', e => erros.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(url);
  const texto = () => p.locator('main').innerText();
  const out = () => p.locator('#out').innerText();

  ok(!/NaN|undefined|Infinity/.test(await texto()) && !(await p.locator('#bloco_calc').isVisible()), 'em branco: sem NaN e sem painel de cálculo');
  ok(await p.locator('#cond option').count() === 8 && await p.locator('#refs li').count() === 10, '7 condições e 10 fontes listadas');

  // Otite, 12 kg, 18 meses
  await p.fill('#peso', '12'); await p.fill('#anos', '1'); await p.fill('#meses', '6');
  await p.selectOption('#cond', 'oma');
  ok(await p.locator('#esquemas .opcao').count() === 7 && (await p.locator('#cond_notas').innerText()).includes('Menores de 6 meses'), 'otite: 7 esquemas e critérios de tratamento');
  await p.click('#esquemas .opcao >> nth=0');
  ok(await p.inputValue('#dose') === '50' && await p.inputValue('#dias') === '10' && await p.inputValue('#conc') === '50', 'otite: dose mínima, 10 dias em menor de 2 anos, concentração da Rename');
  let o = await out();
  ok(o.includes('4,0 mL') && o.includes('200 mg') && o.includes('600 mg · 50,0 mg/kg/dia') && o.includes('120 mL'), 'otite: 4 mL por tomada, 200 mg, 120 mL no total');
  ok((await p.locator('#receita').innerText()) === 'Amoxicilina 50 mg/mL, suspensão oral — dar 4 mL por via oral de 8/8 h por 10 dias.', 'texto da prescrição');
  await p.click('#dose_sug .chip:has-text("90")');
  o = await out();
  ok(o.includes('7,0 mL') && o.includes('87,5 mg/kg/dia') && o.includes('7,20 mL'), 'atalho de 90 mg/kg/dia: 7,2 mL exatos, 7 mL arredondados');
  await p.fill('#frasco', '150');
  ok(/Frascos\s+2/.test(await out()), 'frascos: 210 mL em frascos de 150 mL = 2');
  await p.fill('#anos', '3'); await p.fill('#meses', '');
  ok(await p.inputValue('#dias') === '5', 'idade de 3 anos: duração volta a 5 dias');
  await p.fill('#dose', '120');
  ok((await p.locator('#avisos').innerText()).includes('fora da faixa'), 'dose fora da faixa do documento: alerta');
  if (process.env.CAPTURAS) { await p.fill('#dose', '50'); await p.fill('#anos', '1'); await p.fill('#meses', '6'); await p.screenshot({ path: path.join(process.env.CAPTURAS, 'atb-otite.png'), fullPage: true }); }

  // REMUME São Paulo
  ok((await p.locator('#esquemas .opcao >> nth=0').innerText()).toUpperCase().includes('REMUME SP') && (await p.locator('#esquemas .opcao:has-text("Cefuroxima")').innerText()).toUpperCase().includes('FORA DA REMUME SP'), 'selos de disponibilidade na REMUME São Paulo');
  await p.check('#so_remume');
  ok(await p.locator('#esquemas .opcao').count() === 5 && await p.locator('#bloco_calc').isVisible(), 'filtro REMUME: 5 esquemas na otite, esquema escolhido mantido');
  await p.uncheck('#so_remume');
  await p.click('#esquemas .opcao:has-text("clavulanato")');
  ok(await p.inputValue('#conc') === '' && (await p.locator('#avisos').innerText()).includes('Não consta da REMUME') && await p.locator('#conc_sug .chip').count() === 1, 'amoxicilina + clavulanato: fora da REMUME, concentração da Rename como atalho');
  await p.click('#esquemas .opcao >> nth=0');

  // Teto de dose
  await p.fill('#peso', '40'); await p.fill('#dose', '50');
  ok((await out()).includes('10,0 mL') && (await p.locator('#avisos').innerText()).includes('teto de 500 mg por tomada'), 'teto de 500 mg por tomada aplicado');

  // Faringoamigdalite: benzatina
  await p.selectOption('#cond', 'faringo');
  ok(!(await p.locator('#bloco_calc').isVisible()), 'trocar a condição limpa o esquema');
  await p.click('#esquemas .opcao >> nth=0');
  ok((await out()).includes('1.200.000 UI') && !(await p.locator('#dose').isVisible()), 'benzatina: 1.200.000 UI para 40 kg, sem campos de cálculo');
  await p.fill('#peso', '20');
  ok((await out()).includes('600.000 UI'), 'benzatina: 600.000 UI para 20 kg');
  await p.fill('#peso', '30');
  ok((await out()).includes('DADO A CONFIRMAR'), 'benzatina: 30 kg exatos = dado a confirmar');

  // Idade e condição
  await p.fill('#anos', ''); await p.fill('#meses', '1'); await p.fill('#peso', '4');
  await p.selectOption('#cond', 'itu'); await p.click('#esquemas .opcao >> nth=0');
  ok((await p.locator('#avisos').innerText()).includes('Menor de 2 meses'), 'infecção urinária em menor de 2 meses: alerta');

  // Sem apresentação líquida: só mg
  await p.fill('#meses', ''); await p.fill('#anos', '4'); await p.fill('#peso', '16');
  await p.selectOption('#cond', 'oma'); await p.click('#esquemas .opcao:has-text("Cefuroxima")');
  ok(await p.inputValue('#conc') === '' && (await out()).includes('240 mg') && (await p.locator('#receita').innerText()).includes('dar 240 mg'), 'sem concentração: resultado e prescrição em mg');

  // Cálculo livre
  await p.click('[data-modo="med"]');
  ok(await p.locator('#bloco_med').isVisible() && !(await p.locator('#bloco_dx').isVisible()), 'modo por medicamento');
  await p.selectOption('#med', { label: 'Azitromicina' });
  await p.fill('#peso', '20'); await p.fill('#dose', '10'); await p.fill('#dias', '5');
  ok((await out()).includes('5,0 mL') && (await out()).includes('25 mL'), 'cálculo livre: azitromicina 10 mg/kg/dia, 20 kg = 5 mL');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'atb-livre.png'), fullPage: true });

  // Limpar, entradas inválidas e privacidade
  p.once('dialog', d => d.accept()); await p.click('#limpar');
  ok(await p.inputValue('#peso') === '' && !(await p.locator('#bloco_calc').isVisible()) && await p.locator('#bloco_dx').isVisible(), 'limpar tudo');
  await p.fill('#peso', 'abc'); await p.selectOption('#cond', 'pac'); await p.click('#esquemas .opcao >> nth=0');
  ok(!/NaN|undefined|Infinity/.test(await texto()) && await p.getAttribute('#peso', 'aria-invalid') === 'true', 'entrada inválida: sem NaN e campo sinalizado');
  const g = await p.evaluate(() => ({ c: document.cookie, l: localStorage.length, s: sessionStorage.length }));
  ok(g.c === '' && g.l === 0 && g.s === 0, 'sem cookies nem armazenamento local');
  ok(externos.length === 0, 'nenhuma requisição externa');
  ok(erros.length === 0, 'nenhum erro no console' + (erros.length ? ': ' + erros.join(' | ') : ''));

  const m = await (await b.newContext({ viewport: { width: 390, height: 800 } })).newPage();
  await m.goto(url); await m.fill('#peso', '12'); await m.selectOption('#cond', 'oma'); await m.click('#esquemas .opcao >> nth=0');
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular (390 px): sem rolagem horizontal');
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})();
