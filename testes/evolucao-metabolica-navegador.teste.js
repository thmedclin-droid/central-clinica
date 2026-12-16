// Teste de navegador da evolução de saúde metabólica: node testes/evolucao-metabolica-navegador.teste.js
// Abre a página direto do arquivo (file://), sem servidor nem internet. Dados fictícios.
const { chromium } = require('playwright');
const path = require('path');
const url = 'file://' + path.join(__dirname, '../ferramentas/evolucao-metabolica/index.html');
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
  p.on('dialog', d => d.accept());
  await p.goto(url);
  const texto = () => p.inputValue('#texto');

  ok(await texto() === '', 'em branco: texto vazio (a data sozinha não gera texto)');
  ok(!/NaN|undefined|Infinity/.test(await p.locator('main').innerText()), 'em branco: sem NaN nem erro');
  ok(/^\d{2}\/\d{2}\/\d{4}$/.test(await p.inputValue('#data')), 'data da consulta já vem com a data de hoje');
  ok(await p.locator('header img').evaluate(i => i.naturalWidth > 0 && i.src.includes('icone-consultorio')), 'ícone do consultório no cabeçalho');
  ok(!/nutr[óo]log(o|ista)/i.test(await p.locator('body').innerText()), 'página não usa "nutrólogo" nem "nutrologista"');

  // Consulta
  await p.fill('#data', '16/12/2026');
  for (const [id, v] of [['nome', 'Fulana de Teste'], ['nasc', '10/05/1988'], ['altura', '165'], ['peso', '88'], ['queixa', 'deseja perder peso'],
    ['comp_bmr', '1520'], ['comp_pgordura', '38,2'], ['nec_fator', '1,6'], ['exd_glicemico', '01/12/2026'], ['ex_glicemico', 'glicemia 98 mg/dL; HbA1c 5,6%'],
    ['hab_sono', '7 h por noite'], ['rec_cafe', '7h: pão com ovo, café sem açúcar']]) await p.fill('#' + id, v);
  await p.click('[data-grupo="sexo"] [data-v="f"]');
  ok((await p.locator('#idade_out').innerText()).includes('38'), 'idade calculada pela data de nascimento');
  await p.fill('#condutas', 'prescrevo tirzepatida 2,5 mg sc 1x/semana por 4 semanas');
  let t = await texto();
  ok(t.startsWith('NOME: FULANA DE TESTE\nDATA DE NASCIMENTO: 10/05/1988\nIDADE: 38 ANOS\nSEXO: FEMININO\nALTURA: 1,65 M\nDATA DA CONSULTA: 16/12/2026\n\nQUEIXA PRINCIPAL\nDESEJA PERDER PESO'), 'consulta: cabeçalho e queixa');
  ok(t.includes('HÁBITOS\nSONO: 7 H POR NOITE') && t.includes('RECORDATÓRIO ALIMENTAR\nCAFÉ DA MANHÃ: 7H: PÃO COM OVO, CAFÉ SEM AÇÚCAR'), 'consulta: hábitos e recordatório');
  // Hábitos por clique: marca, desmarca, opções opostas se excluem, destaque em laranja.
  await p.click('[data-para="hab_sono"][data-txt="INSÔNIA"]'); await p.click('[data-para="hab_sono"][data-txt="PRESERVADO"]'); await p.click('[data-para="hab_sono"][data-txt="REPARADOR"]');
  ok((await p.inputValue('#hab_sono')) === '7 h por noite, PRESERVADO, REPARADOR' && await p.getAttribute('[data-para="hab_sono"][data-txt="INSÔNIA"]', 'aria-pressed') === 'false' && await p.getAttribute('[data-para="hab_sono"][data-txt="PRESERVADO"]', 'aria-pressed') === 'true', 'hábitos: sono por clique, opostos se excluem');
  await p.click('[data-para="hab_atividade"][data-txt="MUSCULAÇÃO"]'); await p.click('[data-para="hab_atividade"][data-txt="CORRIDA"]'); await p.click('[data-para="hab_atividade"][data-txt="3X/SEMANA"]'); await p.click('[data-para="hab_atividade"][data-txt="5X/SEMANA"]');
  ok((await p.inputValue('#hab_atividade')) === 'MUSCULAÇÃO, CORRIDA, 5X/SEMANA', 'hábitos: atividades somam e a frequência troca');
  await p.click('[data-para="hab_atividade"][data-txt="CORRIDA"]');
  ok((await p.inputValue('#hab_atividade')) === 'MUSCULAÇÃO, 5X/SEMANA', 'hábitos: segundo clique desmarca');
  await p.click('[data-para="hab_hidratacao"][data-txt="ADEQUADA (APROX. 35 ML/KG/DIA)"]'); await p.click('[data-para="hab_hidratacao"][data-txt="2 L/DIA"]');
  ok((await p.inputValue('#hab_hidratacao')) === 'ADEQUADA (APROX. 35 ML/KG/DIA), 2 L/DIA', 'hábitos: vírgula dentro do parêntese não quebra a opção');
  await p.fill('#hab_sono', '7 h por noite'); await p.fill('#hab_atividade', ''); await p.fill('#hab_hidratacao', '');
  ok(t.includes('RESULTADO: 32,3 KG/M²\nCLASSIFICAÇÃO: OBESIDADE GRAU I'), 'consulta: cálculo do IMC');
  ok(t.includes('PERFIL GLICÊMICO (01/12/2026): GLICEMIA 98 MG/DL ||| HBA1C 5,6%'), 'consulta: exames em uma linha por segmento');
  ok(t.includes('PESO AJUSTADO: 73,0 KG') && t.includes('GET: 2.432 KCAL/DIA\nDÉFICIT: 365 KCAL/DIA\nMETA CALÓRICA: 2.067 KCAL/DIA') && t.includes('META PROTEICA: 131 G/DIA'), 'consulta: necessidades nutricionais');
  ok(t.includes('CONDUTAS\nPRESCREVO TIRZEPATIDA 2,5 MG SC 1X/SEMANA POR 4 SEMANAS') && t.includes('PONTOS PARA CONSIDERAÇÃO DO MÉDICO\nHISTÓRIA DE CÂNCER MEDULAR DE TIREOIDE/MEN 2 NÃO REGISTRADA.'), 'consulta: condutas e ponto automático de segurança');
  ok(t === t.toUpperCase() && !/\n\n\n/.test(t) && !/NaN|undefined|NÃO INFORMADO|DADO A CONFIRMAR/i.test(t), 'consulta: caixa alta, uma linha em branco entre seções, sem marcador de dado ausente');
  ok((await p.locator('#nec_out').innerText()).includes('2.067') && (await p.locator('#nec_passos').innerText()).includes('Peso de referência'), 'painel de necessidades e passos do cálculo na tela');
  await p.click('#neg_chips .chip >> nth=5');
  ok(!(await texto()).includes('MEN 2 NÃO REGISTRADA'), 'negativa de MEN 2 marcada retira o ponto de segurança');
  await p.uncheck('#nec_on');
  ok(!(await texto()).includes('NECESSIDADES NUTRICIONAIS'), 'necessidades saem do texto quando desmarcadas');
  await p.check('#nec_on');
  await p.click('[data-grupo="deficit"] [data-v="300"]');
  ok((await texto()).includes('DÉFICIT: 300 KCAL/DIA\nMETA CALÓRICA: 2.132 KCAL/DIA'), 'déficit de 300 kcal');
  await p.fill('#peso', 'abc');
  ok(!/NaN/.test(await texto()) && !/NaN/.test(await p.locator('main').innerText()), 'valor inválido não gera NaN');
  await p.fill('#peso', '88');

  // Medicações: Tab na última coluna abre nova linha
  await p.locator('#meds .med input').first().fill('metformina');
  await p.locator('#meds .med input').nth(3).focus(); await p.keyboard.press('Tab');
  ok(await p.locator('#meds .med').count() === 2, 'Tab na última coluna abre nova linha de medicação');
  ok((await texto()).includes('MEDICAÇÕES EM USO:\nMETFORMINA'), 'medicação entra na anamnese');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'metab-consulta.png'), fullPage: true });

  // Retorno
  await p.click('[data-grupo="modelo"] [data-v="retorno"]');
  ok(await p.locator('#m_retorno').isVisible() && !(await p.locator('#m_consulta').isVisible()), 'modelo Retorno troca os blocos da tela');
  for (const [id, v] of [['r_evolucao', 'boa adesão ao plano'], ['bio_data', '16/12/2026'], ['ant_data', '16/11/2026'], ['bio_peso', '84,5'], ['ant_peso', '88'],
    ['bio_pgordura', '36'], ['ant_pgordura', '38,2'], ['bio_mme', '28,1'], ['ant_mme', '28,4']]) await p.fill('#' + id, v);
  await p.click('#topicos .chip >> nth=0');
  await p.fill('#condutas', 'mantenho tirzepatida 5 mg sc 1x/semana');
  t = await texto();
  ok(t.startsWith('RETORNO – 16/12/2026\n\nEVOLUÇÃO COMPARATIVA\nBOA ADESÃO AO PLANO. '), 'retorno: título e evolução comparativa');
  ok(t.includes('BIOIMPEDÂNCIA – 16/12/2026\nPESO: 84,5 KG') && t.includes('COMPARAÇÃO COM A ANTERIOR (16/11/2026)\nPESO: 88,0 → 84,5 (−3,5 KG)\n% GORDURA: 38,2 → 36,0% (−2,2 P.P.)\nMASSA MUSCULAR ESQUELÉTICA: 28,4 → 28,1 (−0,3 KG)'), 'retorno: bioimpedância e comparação com a anterior');
  ok(t.endsWith('CONDUTA\nMANTENHO TIRZEPATIDA 5 MG SC 1X/SEMANA') && !t.includes('NOME:'), 'retorno: conduta; sem cabeçalho de identificação');
  ok((await p.locator('#dif_peso').innerText()).includes('3,5'), 'retorno: diferença mostrada na tabela');
  if (process.env.CAPTURAS) await p.screenshot({ path: path.join(process.env.CAPTURAS, 'metab-retorno.png'), fullPage: true });

  // Copiar e limpar
  await p.click('#copiar'); await p.waitForFunction(() => document.getElementById('copiado').textContent.length > 0, null, { timeout: 3000 }).catch(() => {});
  ok(/copiado|manualmente/.test(await p.locator('#copiado').textContent()), 'botão copiar responde: ' + await p.locator('#copiado').textContent());
  await p.click('#limpar_fim');
  ok(await texto() === '' && await p.inputValue('#peso') === '' && await p.evaluate(() => window.scrollY) === 0, 'limpar no fim: zera tudo e volta ao início');

  // Celular
  await p.setViewportSize({ width: 360, height: 740 });
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360), '360 px: sem rolagem lateral');
  await p.click('[data-grupo="modelo"] [data-v="retorno"]');
  ok(await p.evaluate(() => document.documentElement.scrollWidth <= 360), '360 px: retorno sem rolagem lateral');

  ok(erros.length === 0, 'sem erros no console ' + erros.join(' | '));
  ok(externos.length === 0, 'nenhuma requisição externa ' + externos.join(' | '));
  ok((await ctx.cookies()).length === 0 && await p.evaluate(() => localStorage.length + sessionStorage.length) === 0, 'nada armazenado (cookies/storage)');
  await b.close();
  console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
  process.exit(falhas ? 1 : 0);
})();
