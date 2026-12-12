// Conferência obrigatória da calculadora de hidratação: node --test testes/hidratacao.teste.js
// (Array.from: os vetores vêm de outro contexto de execução.)
// Lê o motor de cálculo de dentro do index.html (não há cópia das fórmulas). Todos os dados são fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '../ferramentas/hidratacao-esporte/index.html'), 'utf8');
const fonte = /<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1];
const caixa = { module: { exports: {} } }; vm.runInNewContext(fonte, caixa);
const H = caixa.module.exports;
const perto = (a, b, eps = 1e-9) => assert.ok(Math.abs(a - b) < eps, `${a} != ${b}`);

test('Caso 1: teste, prova de 300 min e sódio', () => {
  const t = H.calcTeste({ condicao: 'sim', pesoAntes: '72', pesoDepois: '70,8', ingerido: '1,0', urina: '', duracao: '120' });
  perto(t.suorTotal, 2.2); perto(t.taxa, 1.1);
  assert.equal(H.fmt(t.taxa, 2), '1,10'); assert.equal(H.fmt(t.perdaPct, 1), '1,7'); assert.equal(t.faixa, 'limiar de atenção');
  const p = H.calcProva({ duracao: '300', peso: '72', ingestao: '850', sodioBebida: '500' }, { taxaTeste: t.taxa, sodioSuor: H.sodioSuor('900', '') });
  assert.equal(H.fmt(p.perdaTotal, 1), '5,5');
  assert.equal(H.fmt(p.piso), '812'); assert.equal(H.fmt(p.teto), '1.100');
  assert.equal(H.fmt(p.sodioPerdaHora), '990'); assert.equal(H.fmt(p.sodioPerdaProva), '4.950');
  assert.equal(H.fmt(p.sodioRepostoHora), '425');
  assert.equal(H.fmt(p.sodioDeficitHora), '565'); assert.equal(H.fmt(p.sodioDeficitProvaG, 1), '2,8');
  assert.deepEqual(Array.from(p.antes4h, x => H.fmt(x)), ['360', '504']);
  assert.deepEqual(Array.from(p.antes2h, x => H.fmt(x)), ['216', '360']);
  assert.equal(p.estrategia, 'reposição planejada');
  assert.ok(p.alertas.some(a => a.texto.includes('não cobre a perda de sódio')));
  assert.ok(!p.alertas.some(a => a.texto.includes('acima do teto') || a.texto.includes('abaixo do piso')));
});

test('Caso 2: zona de FC, perfil intermediário e três provas', () => {
  const t = H.calcTeste({ condicao: 'sim', pesoAntes: '58', pesoDepois: '56,9', ingerido: '0,7', duracao: '120', fcMedia: '158', fcMax: '185' });
  assert.equal(H.fmt(t.taxa, 2), '0,90'); assert.equal(H.fmt(t.pctFC), '85'); assert.equal(t.zona, 'Z3');
  const ctx = { taxaTeste: t.taxa, sodioSuor: H.sodioSuor('', 'intermediario'), zonaTeste: t.zona };
  assert.equal(ctx.sodioSuor, 1150);
  const [a, b, c] = ['270', '132', '60'].map(d => H.calcProva({ duracao: d, peso: '58' }, ctx));
  assert.deepEqual([a, b, c].map(p => H.fmt(p.piso)), ['642', '373', '0']);
  [a, b, c].forEach(p => assert.equal(H.fmt(p.teto), '900'));
  assert.equal(c.estrategia, 'de acordo com a sede');
  assert.ok(c.alertas.some(x => x.texto.startsWith('Piso zero')));
  assert.equal(H.fmt(a.sodioPerdaHora), '1.035');
  assert.ok(a.riscos.includes('prova acima de 240 min')); assert.ok(!b.riscos.includes('prova acima de 240 min'));
});

test('Caso 3: pós-prova com ganho de peso e sódio 129', () => {
  const r = H.calcPos({ pesoAntes: '72', pesoDepois: '72,8', ingerido: '6,0', duracao: '300', sodioPlasmatico: '129' });
  assert.equal(r.faixa, 'ganho de peso'); assert.equal(r.reposicao, null);
  assert.ok(r.alertas.some(a => a.texto.includes('sódio antes de soro; não oferecer água')));
  assert.ok(r.alertas.some(a => a.texto.includes('entre 125 e 130')));
  assert.equal(r.faixaSodio, 'sintomas inespecíficos');
});

test('Campos em branco ou inválidos: nenhum NaN, nenhum erro', () => {
  const semNaN = o => assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(o, (k, v) => typeof v === 'number' && !isFinite(v) ? String(v) : v)), JSON.stringify(o));
  for (const x of ['', '  ', 'abc', '1,2,3', null, undefined]) {
    semNaN(H.calcTeste({ pesoAntes: x, pesoDepois: x, ingerido: x, urina: x, duracao: x, fcMedia: x, fcMax: x }));
    semNaN(H.calcProva({ duracao: x, peso: x, taxaAjustada: x, ingestao: x, sodioBebida: x }, { taxaTeste: x, sodioSuor: x }));
    semNaN(H.calcPos({ pesoAntes: x, pesoDepois: x, ingerido: x, urina: x, duracao: x, sodioPlasmatico: x }));
    assert.equal(H.fmt(H.num(x)), '—');
  }
  semNaN(H.calcTeste()); semNaN(H.calcProva()); semNaN(H.calcPos());
  semNaN(H.calcTeste({ pesoAntes: '0', pesoDepois: '0', ingerido: '0', duracao: '0', fcMedia: '0', fcMax: '0' }));
  semNaN(H.calcProva({ duracao: '0', peso: '0', ingestao: '0', sodioBebida: '0' }, { taxaTeste: 1 }));
  assert.equal(H.calcProva({ duracao: '120', peso: '70' }, {}).taxa, null);
  assert.ok(H.calcProva({ duracao: '120', peso: '70' }, {}).alertas.some(a => a.texto.includes('DADO A CONFIRMAR')));
});

test('Faixas, zonas e formatação', () => {
  assert.deepEqual([-0.5, 0, 0.99, 1, 2, 3, 5, 5.01].map(H.faixaPerda),
    ['ganho de peso', 'sem efeito', 'sem efeito', 'limiar de atenção', 'começa a pesar', 'prejuízo claro', 'prejuízo claro', 'risco clínico']);
  assert.deepEqual([54.9, 55, 72, 82, 87, 92, 100].map(p => H.zona(p)), ['abaixo de Z1', 'Z1', 'Z2', 'Z3', 'Z4', 'Z5', 'Z5']);
  assert.equal(H.zona(85, ['55', '72', '86', '90', '95']), 'Z2');
  assert.deepEqual([124.9, 125, 129.9, 130, 134.9, 135].map(H.faixaSodio), ['emergência', 'sintomas inespecíficos', 'sintomas inespecíficos', 'leve ou assintomático', 'leve ou assintomático', null]);
  assert.deepEqual([60, 90, 91].map(d => H.calcProva({ duracao: d }, {}).estrategia), ['de acordo com a sede', 'avaliar calor e sudorese', 'reposição planejada']);
  assert.deepEqual([270, 60, 45, 300].map(H.duracaoExtenso), ['4 h 30 min', '1 h', '45 min', '5 h']);
  assert.equal(H.num('1,5'), 1.5); assert.equal(H.num('1.5'), 1.5); assert.equal(H.fmt(1234.5, 1), '1.234,5');
});

test('Alertas da prova: teto, piso, taxa ajustada, zona e fatores de risco', () => {
  const ctx = { taxaTeste: 1.1, sodioSuor: 900, zonaTeste: 'Z3', sexo: 'F', aine: 'sim', ganho: 'sim' };
  const acima = H.calcProva({ duracao: '300', peso: '72', ingestao: '1200', sodioBebida: '500', zonaPrevista: 'Z2' }, ctx);
  assert.ok(acima.alertas.some(a => a.texto.includes('acima do teto')));
  assert.ok(acima.alertas.some(a => a.texto.includes('Zona do teste (Z3) diferente da zona prevista (Z2)')));
  assert.deepEqual(Array.from(acima.riscos), ['prova acima de 240 min', 'sexo feminino', 'uso de AINE', 'ganho de peso prévio em prova']);
  assert.ok(H.calcProva({ duracao: '300', peso: '72', ingestao: '500' }, ctx).alertas.some(a => a.texto.includes('abaixo do piso')));
  const just = H.calcProva({ duracao: '300', peso: '72', ingestao: '812' }, { taxaTeste: 2.2000000000000030 / 2 });
  assert.ok(!just.alertas.some(a => a.texto.includes('abaixo do piso')), 'ingestão igual ao piso exibido não gera alerta');
  assert.ok(!H.calcProva({ duracao: '300', peso: '72', ingestao: '1100' }, { taxaTeste: 1.1 }).alertas.some(a => a.texto.includes('acima do teto')));
  const aj = H.calcProva({ duracao: '300', peso: '72', taxaAjustada: '1,4' }, ctx);
  assert.equal(aj.origemTaxa, 'ajustada'); assert.equal(H.fmt(aj.teto), '1.400');
  assert.ok(aj.alertas.some(a => a.texto.includes('Taxa ajustada em uso'))); assert.ok(aj.alertas.some(a => a.texto.includes('a definir')));
  const t = H.calcTeste({ pesoAntes: '70', pesoDepois: '70,2', ingerido: '1', duracao: '60' });
  assert.ok(t.alertas.some(a => a.texto.includes('Risco de hiponatremia'))); assert.ok(t.alertas.some(a => a.texto.includes('não informada')));
  assert.ok(H.calcTeste({ condicao: 'nao', pesoAntes: '70' }).alertas.some(a => a.texto.includes('condição diferente')));
});
