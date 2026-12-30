// Testes do motor da ferramenta de anticoncepção. Dados fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'anticoncepcao', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const A = ctx.module.exports;
const cond = id => A.CONDICOES.find(c => c.id === id);

test('tabela da OMS transcrita do protocolo municipal: 29 condições × 6 métodos', () => {
  assert.equal(A.CONDICOES.length, 29);
  A.CONDICOES.forEach(c => assert.equal(c.c.length, 6, c.id));
  assert.deepEqual(Array.from(cond('fumo_35p').c), ['4', '4', '1', '1', '1', '1']);
  assert.deepEqual(Array.from(cond('anticonv').c), ['3', '2', '1', '3', '1', '1']);
  assert.deepEqual(Array.from(cond('ca_mama').c), ['4', '4', '4', '4', '1', '1']);
  assert.deepEqual(Array.from(cond('gravidez').c), ['B', 'B', 'C', 'C', '4', '1']);
});
test('faixa de hipertensão com PAD 90 a 99 mmHg', () => {
  assert.match(cond('has_1').nome, /PAD 90 a 99/);
  assert.ok(!A.CONDICOES.some(c => /80 a 89|80-89/.test(c.nome)));
});
test('valor e rótulo das células', () => {
  assert.equal(A.valor('2|3'), 3); assert.equal(A.valor('2/3'), 3); assert.equal(A.valor('B'), null); assert.equal(A.valor('D/E'), null); assert.equal(A.valor('1·A'), 1);
  assert.equal(A.rotulo('2|3'), '2 início · 3 manutenção'); assert.equal(A.rotulo('3/4'), '3 ou 4'); assert.equal(A.rotulo('F/G'), 'nota F e G');
});
test('elegibilidade: maior categoria por coluna e notas', () => {
  const e = A.elegibilidade(['fumo_35', 'has_1', 'am_6s']);
  assert.deepEqual(Array.from(e.colunas, c => c.max), [4, 4, 3, 3, 1, 1]);
  assert.deepEqual(Array.from(e.notas), ['D', 'E']);
  assert.equal(A.elegibilidade([]).condicoes.length, 0);
});
test('validade dos LARC pela data de inserção', () => {
  assert.equal(A.dataBR(A.somaAnos('2026-12-10', 5)), '10/12/2031');
  assert.equal(A.dataBR(A.somaAnos('2024-02-29', 8)), '29/02/2032');
  assert.equal(A.dataBR(A.somaAnos('2024-02-29', 5)), '28/02/2029');
  const t = (s) => A.textos(Object.assign({ modo: 'uso' }, s), A.elegibilidade([])).evolucao;
  assert.match(t({ metodo: 'diu', data: '2026-01-05' }), /VALIDADE DE 10 ANOS: TROCA PREVISTA ATÉ 05\/01\/2036/);
  assert.match(t({ metodo: 'siu52', data: '2026-01-05' }), /8 ANOS \(USO EXCLUSIVO PARA CONTRACEPÇÃO\).*05\/01\/2034/);
  assert.match(t({ metodo: 'siu52', data: '2026-01-05', tratamento: true }), /5 ANOS \(USO TERAPÊUTICO\).*05\/01\/2031/);
  assert.match(t({ metodo: 'siu19', data: '2026-01-05' }), /05\/01\/2031/);
  assert.match(t({ metodo: 'implante', data: '2026-01-05' }), /VALIDADE DE 5 ANOS/);
});
test('prescrição da pílula combinada com categoria no texto', () => {
  const r = A.textos({ metodo: 'aco', qtd: '3' }, A.elegibilidade(['fumo_35']));
  assert.match(r.receita, /^LEVONORGESTREL 0,15 MG \+ ETINILESTRADIOL 0,03 MG ---- 03 CARTELAS\n/);
  assert.match(r.evolucao, /MAIOR CATEGORIA PARA O MÉTODO: 3/);
  assert.ok(r.avisos.some(a => a.startsWith('Categoria 3')));
  const s = A.textos({ metodo: 'aco' }, A.elegibilidade([]));
  assert.ok(!/CRITÉRIOS DE ELEGIBILIDADE/.test(s.evolucao), 'sem condição marcada, sem linha de elegibilidade');
});
test('emergência: 2 comprimidos de 0,75 mg em dose única', () => {
  const r = A.textos({ metodo: 'emerg' }, A.elegibilidade([]));
  assert.match(r.receita, /^LEVONORGESTREL 0,75 MG ---- 02 COMPRIMIDOS\nTOMAR 2 COMPRIMIDOS JUNTOS/);
  assert.match(r.evolucao, /LEVONORGESTREL 1,5 MG EM DOSE ÚNICA/);
});
test('LARC: encaminhamento para a fila, critério e avisos', () => {
  const sem = A.textos({ metodo: 'siu19', modo: 'encaminhar' }, A.elegibilidade([]));
  assert.ok(sem.avisos.some(a => /critério de indicação/.test(a)) && sem.avisos.some(a => /conferidas/.test(a)));
  const r = A.textos({ metodo: 'diu', modo: 'encaminhar', conferido: true }, A.elegibilidade([]));
  assert.match(r.evolucao, /^#DISPOSITIVO INTRAUTERINO DE COBRE \(DIU-CU\)#\n/);
  assert.match(r.evolucao, /ENCAMINHO PARA FILA INTERNA DA UNIDADE PARA INSERÇÃO DE DIU DE COBRE\.\nPACIENTE CIENTE DAS ORIENTAÇÕES, COMPREENDE E CONCORDA COM A CONDUTA\.$/);
  assert.match(r.evolucao, /- DURAÇÃO DE 10 ANOS\./); assert.match(r.evolucao, /PERÍODO DE ADAPTAÇÃO DE NO MÍNIMO 6 MESES/);
  assert.match(r.evolucao, /COMPARECER À UNIDADE 1 DIA ANTES DA INSERÇÃO PARA REALIZAÇÃO DOS TESTES RÁPIDOS; TCLE ASSINADO EM 2 VIAS NO DIA DA INSERÇÃO/);
  assert.ok(!/SOLICITO/.test(r.evolucao));
  assert.match(r.guia, /AVALIADA EM CONSULTA MÉDICA\. SEM CONTRAINDICAÇÕES AO MÉTODO\./); assert.match(r.guia, /1 DIA ANTES DA INSERÇÃO PARA TESTES RÁPIDOS/);
  const siu = A.textos({ metodo: 'siu19', modo: 'encaminhar', conferido: true, criterios: ['Contracepção em adolescente de 14 a 19 anos'] }, A.elegibilidade([]));
  assert.match(siu.evolucao, /FILA DA REGULAÇÃO PARA INSERÇÃO DE SIU DE LEVONORGESTREL 19,5 MG/); assert.match(siu.guia, /ANEXO 2/); assert.ok(!/TESTES RÁPIDOS/.test(siu.evolucao));
  assert.equal(r.avisos.length, 0);
});
test('esterilização: prazo de 60 dias e requisitos da lei', () => {
  const r = A.textos({ metodo: 'ester', tipoEster: 'vasectomia', data: '2026-12-01' }, A.elegibilidade([]));
  assert.match(r.evolucao, /60 DIAS/); assert.ok(!/NO PARTO/.test(r.evolucao)); assert.match(r.guia, /VASECTOMIA.*01\/12\/2026/);
  assert.ok(r.avisos[0].includes('21 anos'));
});
test('listas municipais de DIU, SIU e implante', () => {
  assert.equal(A.LARC.diu.itens.length, 17); assert.equal(A.LARC.siu.itens.length, 11); assert.equal(A.LARC.siu.exclusao.length, 3);
  assert.equal(A.LARC.implante.itens.length, 10); assert.equal(A.CRIT.siu52.itens.length, 12); assert.equal(A.CRIT.siu19.itens.length, 5); assert.equal(A.CRIT.implante.itens.length, 3);
});
test('implante pela Nota Técnica nº 01/2026: 14 a 49 anos, adolescente sem exigência de responsável', () => {
  const sem = A.textos({ metodo: 'implante', modo: 'encaminhar', conferido: true }, A.elegibilidade([]));
  assert.ok(sem.avisos.some(a => /faixa etária/.test(a)));
  const r = A.textos({ metodo: 'implante', modo: 'encaminhar', conferido: true, criterios: ['Adolescente de 14 a 17 anos'] }, A.elegibilidade([]));
  assert.match(r.evolucao, /ELEGÍVEL CONFORME NOTA TÉCNICA Nº 01\/2026 SMS-SP \(ADOLESCENTE DE 14 A 17 ANOS\), SEM CONTRAINDICAÇÕES AO MÉTODO\./);
  assert.match(r.evolucao, /CONSENTIMENTO INFORMADO/); assert.match(r.evolucao, /DIREITO À RETIRADA A QUALQUER TEMPO/); assert.ok(!/RESPONSÁVEL/.test(r.evolucao)); assert.ok(!/PRIORIDADE|LISTA DE ESPERA/.test(r.evolucao));
  assert.match(r.evolucao, /^#IMPLANTE SUBDÉRMICO DE ETONOGESTREL#\n/); assert.match(r.evolucao, /- DURAÇÃO DE ATÉ 5 ANOS\./); assert.match(r.evolucao, /NÃO SIGNIFICAM FALHA DO MÉTODO/); assert.match(r.evolucao, /RETORNOS COM 1, 3, 6 E 12 MESES/); assert.match(r.evolucao, /FILA INTERNA DA UNIDADE/); assert.match(r.evolucao, /TESTES RÁPIDOS; TERMO DE CONSENTIMENTO ASSINADO NO DIA DA INSERÇÃO/);
  assert.match(r.guia, /^#IMPLANTE SUBDÉRMICO DE ETONOGESTREL#\nENCAMINHO PACIENTE PARA FILA INTERNA DA UNIDADE PARA INSERÇÃO DE IMPLANTE SUBDÉRMICO DE ETONOGESTREL 68 MG, COMO MÉTODO CONTRACEPTIVO, POR DESEJO DA PACIENTE\./);
  assert.match(r.guia, /AVALIADA EM CONSULTA MÉDICA, ELEGÍVEL CONFORME NOTA TÉCNICA Nº 01\/2026 SMS-SP \(ADOLESCENTE DE 14 A 17 ANOS\), SEM CONTRAINDICAÇÕES AO MÉTODO\./);
  const c = A.textos({ metodo: 'implante', modo: 'encaminhar', conferido: true, responsavel: true, criterios: ['Adolescente de 14 a 17 anos'] }, A.elegibilidade([]));
  assert.match(c.evolucao, /PRESENTE ADULTO RESPONSÁVEL/);
  const m = A.textos({ metodo: 'implante', modo: 'encaminhar', conferido: true, criterios: ['Adolescente de 10 a 13 anos (caso especial)'] }, A.elegibilidade([]));
  assert.ok(m.avisos.some(a => /SINAN/.test(a)));
  const ad = A.textos({ metodo: 'implante', modo: 'encaminhar', conferido: true, criterios: ['Mulher de 18 a 49 anos'] }, A.elegibilidade([]));
  assert.ok(!/ADOLESCENTE/.test(ad.evolucao) && ad.avisos.length === 0);
});

test('pós-parto: prazos de cada método pelo texto das fontes', () => {
  const st = (o) => Object.fromEntries(A.posParto(o).map(x => [x.id, x.st]));
  assert.equal(A.posParto({ amam: null, dias: 10 }).length, 0);
  let r = st({ amam: 'exclusiva', dias: 21 });
  assert.equal(r.lam, 'pode'); assert.equal(r.mini, 'aguardar'); assert.equal(r.diu, 'aguardar'); assert.equal(r.implante, 'aguardar'); assert.equal(r.aco, 'nao');
  r = st({ amam: 'exclusiva', dias: 42 }); assert.equal(r.mini, 'pode'); assert.equal(r.trim, 'pode'); assert.equal(r.diu, 'pode');
  r = st({ amam: 'parcial', dias: 60 }); assert.equal(r.lam, 'nao');
  r = st({ amam: 'exclusiva', dias: 200 }); assert.equal(r.lam, 'nao');
  r = st({ amam: 'nao', dias: 4 }); assert.equal(r.lam, undefined); assert.equal(r.trim, 'aguardar'); assert.equal(r.aco, 'aguardar');
  r = st({ amam: 'nao', dias: 28 }); assert.equal(r.trim, 'pode'); assert.equal(r.aco, 'pode'); assert.equal(r.mensal_alg, 'pode'); assert.equal(r.mensal_nor, 'nao');
  r = st({ amam: 'nao', dias: 1 }); assert.equal(r.diu, 'pode'); assert.equal(r.implante, 'pode');
  r = st({ amam: 'exclusiva', dias: 60, infeccao: true }); assert.equal(r.diu, 'nao'); assert.equal(r.siu, 'nao');
  assert.equal(A.posParto({ amam: 'exclusiva', dias: 21 })[0].id, 'lam');
});

test('resumo por método: maior categoria em linguagem direta, com o motivo', () => {
  const r = A.resumo(['fumo_35', 'am_6s']);
  assert.equal(r[0].status.rot, 'Não usar');
  assert.equal(r[5].status.rot, 'Pode usar');
  assert.ok(r[4].notas.length === 2);
});
