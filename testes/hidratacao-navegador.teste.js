// Teste de navegador da calculadora de hidratação: node testes/hidratacao-navegador.teste.js
// Abre a página direto do arquivo (file://), sem servidor nem internet. Dados fictícios.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, '../ferramentas/hidratacao-esporte/index.html');
let falhas = 0;
const ok = (c, m) => { console.log((c ? 'OK   ' : 'FALHA') + ' ' + m); if (!c) falhas++; };

(async () => {
  const b = await chromium.launch();
  const ctx = await b.newContext({ viewport: { width: 1280, height: 900 } });
  const p = await ctx.newPage();
  const externos = [], erros = [];
  p.on('request', q => { if (!q.url().startsWith('file://') && !q.url().startsWith('data:')) externos.push(q.url()); });
  p.on('pageerror', e => erros.push(String(e)));
  p.on('console', m => { if (m.type() === 'error') erros.push(m.text()); });
  await p.goto(url);
  const texto = () => p.locator('main').innerText();
  const p1 = () => p.locator('#p1_out').innerText();

  ok(!/NaN|undefined|Infinity/.test(await texto()), 'em branco: sem NaN nem erro');
  ok(await p.locator('.aviso').count() === 0, 'em branco: nenhum alerta');
  ok(await p.evaluate(() => document.fonts.check('15px Montserrat')), 'Montserrat embutida carregada');
  ok(await p.locator('header .logo img').evaluate(i => i.naturalWidth === 4050), 'logo oficial do consultório carregada');

  // Caso 1 (com vírgula e com ponto)
  for (const [id, v] of [['t_pa', '72'], ['t_pd', '70,8'], ['t_ing', '1.0'], ['t_dur', '120'], ['s_medido', '900'],
    ['p1_nome', 'Prova teste'], ['p1_dur', '300'], ['p1_peso', '72'], ['p1_ing', '850'], ['p1_nab', '500'], ['nome', 'Paciente Fictício']]) await p.fill('#' + id, v);
  await p.selectOption('#t_cond', 'sim');
  const t = await p.locator('#t_out').innerText();
  ok(t.includes('1,10 L/h') && t.includes('1,7 % · limiar de atenção') && t.includes('2,20 L'), 'caso 1: taxa 1,10 L/h e perda 1,7 %');
  const r = await p1();
  ok(['5,5 L', '812 mL/h', '1.100 mL/h', '990 mg/h', '4.950 mg', '425 mg/h', '565 mg/h', '2,8 g', '360 a 504 mL', '216 a 360 mL', 'reposição planejada'].every(x => r.includes(x)), 'caso 1: valores da prova');
  ok((await p.locator('#p1_avisos').innerText()).includes('não cobre a perda de sódio'), 'caso 1: alerta de sódio');
  const folha = await p.locator('#folha').innerText();
  ok(['Paciente Fictício', '5 h', '360 a 504 mL', '850 mL por hora', '213 mL a cada 15 minutos', 'entre 812 e 1.100 mL', '990 mg', '425 mg', '1,5 L'].every(x => folha.includes(x)), 'folha do paciente preenchida');
  await p.fill('#f_int', '20');
  ok((await p.locator('#folha').innerText()).includes('283 mL a cada 20 minutos'), 'folha: intervalo entre goles editável');

  // Sugestões (atalhos): só valores já calculados
  const sug = await p.locator('#p1_sug').innerText();
  ok(sug.includes('piso 812') && sug.includes('meio 956') && sug.includes('teto 1.100'), 'sugestões de ingestão: piso, meio e teto calculados');
  await p.click('#p1_sug .chip:has-text("teto")');
  ok(await p.inputValue('#p1_ing') === '1100' && !(await p.locator('#p1_avisos').innerText()).includes('acima do teto'), 'sugestão "teto" preenche a ingestão sem alerta');
  await p.click('#p1_sug .chip:has-text("piso")');
  ok(await p.inputValue('#p1_ing') === '812' && !(await p.locator('#p1_avisos').innerText()).includes('abaixo do piso'), 'sugestão "piso" preenche a ingestão sem alerta');
  await p.fill('#p1_ing', '850');
  await p.click('[data-alvo="f_int"][data-valor="10"]');
  ok((await p.locator('#folha').innerText()).includes('142 mL a cada 10 minutos'), 'sugestão de intervalo entre goles');
  await p.fill('#f_int', '20');
  await p.click('#obs_sug .chip >> nth=0'); await p.click('#obs_sug .chip >> nth=0'); await p.click('#obs_sug .chip >> nth=1');
  ok((await p.inputValue('#f_obs')) === 'Testar esta estratégia em treinos longos antes da prova.\nPesar-se antes e depois da prova, nas mesmas condições.', 'frases de observação: inseridas sem repetir');
  ok(await p.locator('#p1_mod').getAttribute('list') === 'dl_mod' && await p.locator('#dl_clima option').count() === 4, 'listas de modalidade e clima');
  ok(await p.locator('#p2_sug .chip').count() === 0, 'prova vazia: sem sugestões');

  // Impressão: só a folha
  await p.emulateMedia({ media: 'print' });
  ok(await p.locator('#folha').isVisible() && !(await p.locator('#t_out').isVisible()) && !(await p.locator('#p1_avisos').isVisible()) && !(await p.locator('#limpar').isVisible()), 'impressão: só a folha, sem cálculos nem alertas');
  if (process.env.CAPTURAS) await p.pdf({ path: path.join(process.env.CAPTURAS, 'hidratacao-folha.pdf'), format: 'A4' });
  const pdf = await p.pdf({ format: 'A4' });
  ok((pdf.toString('latin1').match(/\/Type\s*\/Page[^s]/g) || []).length === 1, 'impressão: uma página A4');
  await p.emulateMedia({ media: 'screen' });
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'hidratacao-caso1.png'), fullPage: true });

  // Tab só por campos digitáveis
  await p.focus('#nome');
  const vistos = [];
  for (let i = 0; i < 60; i++) { await p.keyboard.press('Tab'); vistos.push(await p.evaluate(() => document.activeElement.tagName + ':' + (document.activeElement.type || ''))); }
  ok(vistos.every(x => /^(INPUT:(text|date)|TEXTAREA:textarea|BODY:)$/.test(x)), 'Tab passa só por campos digitáveis');

  // Limpar tudo com confirmação
  p.once('dialog', d => d.dismiss()); await p.click('#limpar');
  ok(await p.inputValue('#t_pa') === '72', 'limpar: cancelar mantém os dados');
  p.once('dialog', d => d.accept()); await p.click('#limpar');
  ok(await p.inputValue('#t_pa') === '' && await p.inputValue('#nome') === '' && await p.inputValue('#z3') === '82' && await p.inputValue('#f_int') === '15', 'limpar: confirma, apaga e restaura padrões');
  ok(!(await texto()).includes('Paciente Fictício'), 'limpar: nome some da folha');

  // Caso 2
  for (const [id, v] of [['t_pa', '58'], ['t_pd', '56,9'], ['t_ing', '0,7'], ['t_dur', '120'], ['t_fcm', '158'], ['t_fcmax', '185'],
    ['p1_dur', '270'], ['p1_peso', '58'], ['p2_dur', '132'], ['p2_peso', '58'], ['p3_dur', '60'], ['p3_peso', '58']]) await p.fill('#' + id, v);
  await p.selectOption('#s_perfil', 'intermediario');
  const t2 = await p.locator('#t_out').innerText();
  ok(t2.includes('0,90 L/h') && t2.includes('85 % · Z3') && t2.includes('1.150 mg/L'), 'caso 2: 0,90 L/h, 85 % = Z3, perfil intermediário');
  const [a, c2, c3] = [await p1(), await p.locator('#p2_out').innerText(), await p.locator('#p3_out').innerText()];
  ok(a.includes('642 mL/h') && c2.includes('373 mL/h') && /Piso\s+0 mL\/h/.test(c3) && [a, c2, c3].every(x => x.includes('900 mL/h')), 'caso 2: pisos 642, 373 e 0; teto 900');
  ok(c3.includes('de acordo com a sede') && a.includes('1.035 mg/h'), 'caso 2: 60 min de acordo com a sede; sódio 1.035 mg/h');

  // Caso 3
  for (const [id, v] of [['r_pa', '72'], ['r_pd', '72,8'], ['r_ing', '6,0'], ['r_dur', '300'], ['r_na', '129']]) await p.fill('#' + id, v);
  const av = await p.locator('#r_avisos').innerText();
  ok(av.includes('não oferecer água') && av.includes('entre 125 e 130') && (await p.locator('#r_out').innerText()).includes('ganho de peso'), 'caso 3: ganho de peso e sódio 125–130');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'hidratacao-caso2-3.png'), fullPage: true });

  // Entradas inválidas e privacidade
  await p.fill('#t_pa', 'abc'); await p.fill('#p1_dur', '0');
  ok(!/NaN|undefined|Infinity/.test(await texto()), 'entrada inválida: sem NaN');
  ok(await p.getAttribute('#t_pa', 'aria-invalid') === 'true', 'entrada inválida: campo sinalizado');
  const guarda = await p.evaluate(() => ({ c: document.cookie, l: localStorage.length, s: sessionStorage.length }));
  ok(guarda.c === '' && guarda.l === 0 && guarda.s === 0, 'sem cookies nem armazenamento local');
  ok(externos.length === 0, 'nenhuma requisição externa' + (externos.length ? ': ' + externos.join(', ') : ''));
  ok(erros.length === 0, 'nenhum erro no console' + (erros.length ? ': ' + erros.join(' | ') : ''));

  // Tablet
  const m = await (await b.newContext({ viewport: { width: 820, height: 1180 } })).newPage();
  await m.goto(url);
  ok(await m.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'tablet (820 px): sem rolagem horizontal');
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})();
