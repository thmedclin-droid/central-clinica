// Testes do motor da calculadora de antibióticos: node --test testes/antibioticos.teste.js
// Lê os dados e o cálculo de dentro do index.html (não há cópia). Todos os pesos e idades são fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '../ferramentas/antibioticos-pediatria/index.html'), 'utf8');
const caixa = { module: { exports: {} } }; vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], caixa);
const A = caixa.module.exports;
const esq = (cond, med, papel) => A.COND.find(c => c.id === cond).esquemas.find(e => e.med === med && (!papel || e.papel === papel));
const perto = (a, b) => assert.ok(Math.abs(a - b) < 1e-6, `${a} != ${b}`);

test('Amoxicilina na otite: 12 kg, 50 mg/kg/dia de 8/8 h', () => {
  const e = esq('oma', 'amoxicilina');
  const r = A.calc(e, { peso: '12', dose: '50', tomadas: '3', conc: '50', dias: '5', frasco: '150', arredondar: true });
  perto(r.porTomada, 200); perto(r.ml, 4); perto(r.total, 60); assert.equal(r.frascos, 1); perto(r.doseReal, 50);
  assert.equal(r.alertas.length, 0);
  assert.equal(A.receita(e, r, { tomadas: '3', dias: '5', conc: '50' }), 'Amoxicilina 50 mg/mL, suspensão oral — dar 4 mL por via oral de 8/8 h por 5 dias.');
  assert.equal(A.diasPadrao(e, 18), 10); assert.equal(A.diasPadrao(e, 30), 5); assert.equal(A.diasPadrao(e, null), 5);
  assert.ok(A.calc(e, { peso: '12', dose: '50', tomadas: '3', conc: '50', dias: '5', idadeMeses: 18 }).alertas.some(a => a.texto.includes('10 dias')));
});

test('Teto por tomada e por dia', () => {
  const r = A.calc(esq('oma', 'amoxicilina'), { peso: '40', dose: '50', tomadas: '3', conc: '50', dias: '7', arredondar: true });
  perto(r.porTomada, 500); perto(r.ml, 10); perto(r.doseReal, 37.5); assert.ok(r.limitado.includes('500 mg por tomada'));
  const z = A.calc(esq('oma', 'azitromicina'), { peso: '50', dose: '12', tomadas: '1', conc: '40', dias: '5', arredondar: true });
  perto(z.porTomada, 500); perto(z.ml, 12.5); assert.ok(z.limitado.includes('500 mg por dia'));
  const p = A.calc(esq('pac', 'amoxicilina'), { peso: '90', dose: '50', tomadas: '2', conc: '50', dias: '7' });
  perto(p.diaria, 4000); assert.ok(p.limitado.includes('4.000 mg por dia'));
});

test('Arredondamento para 0,5 mL e dose real', () => {
  const r = A.calc(esq('faringo', 'amoxicilina'), { peso: '13', dose: '50', tomadas: '3', conc: '50', dias: '10', arredondar: true });
  perto(r.mlExato, 13 * 50 / 3 / 50); perto(r.ml, 4.5); perto(r.mgReal, 225); perto(r.doseReal, 225 * 3 / 13); perto(r.total, 135);
  const s = A.calc(esq('faringo', 'amoxicilina'), { peso: '13', dose: '50', tomadas: '3', conc: '50', dias: '10', arredondar: false });
  perto(s.ml, s.mlExato); perto(s.doseReal, 50);
});

test('Outros esquemas conferidos à mão', () => {
  const z = A.calc(esq('faringo', 'azitromicina'), { peso: '20', dose: '12', tomadas: '1', conc: '40', dias: '5', arredondar: true });
  perto(z.porTomada, 240); perto(z.ml, 6); perto(z.total, 30);
  const t = A.calc(esq('itu', 'smxtmp'), { peso: '10', dose: '8', tomadas: '2', conc: '8', dias: '5', arredondar: true });
  perto(t.porTomada, 40); perto(t.ml, 5);
  const c = A.calc(esq('celulite', 'cefalexina'), { peso: '15', dose: '100', tomadas: '4', conc: '50', dias: '5', arredondar: true });
  perto(c.porTomada, 375); perto(c.ml, 7.5);
  const n = A.calc(esq('itu', 'nitrofurantoina'), { peso: '20', dose: '5', tomadas: '4', conc: '5', dias: '5', arredondar: true });
  perto(n.porTomada, 25); perto(n.ml, 5);
  const semConc = A.calc(esq('oma', 'cefuroxima'), { peso: '10', dose: '30', tomadas: '2', conc: '', dias: '5' });
  perto(semConc.porTomada, 150); assert.equal(semConc.ml, null); assert.equal(semConc.total, null);
});

test('Penicilina benzatina por peso', () => {
  const e = esq('faringo', 'benzatina');
  assert.ok(A.calc(e, { peso: '20' }).fixa.startsWith('600.000 UI'));
  assert.ok(A.calc(e, { peso: '35' }).fixa.startsWith('1.200.000 UI'));
  const r = A.calc(e, { peso: '30' }); assert.equal(r.fixa, 'DADO A CONFIRMAR'); assert.equal(r.alertas.length, 1);
  assert.equal(A.calc(e, { peso: '' }).fixa, null);
});

test('Alertas: dose e duração fora do documento, idade', () => {
  const e = esq('oma', 'amoxicilina');
  assert.ok(A.calc(e, { peso: '12', dose: '100', tomadas: '3', conc: '50', dias: '5' }).alertas.some(a => a.texto.includes('fora da faixa')));
  assert.ok(A.calc(e, { peso: '12', dose: '40', tomadas: '3', conc: '50', dias: '5' }).alertas.some(a => a.texto.includes('fora da faixa')));
  assert.ok(A.calc(e, { peso: '12', dose: '50', tomadas: '3', conc: '50', dias: '3' }).alertas.some(a => a.texto.includes('Duração')));
  assert.ok(A.alertasCondicao('oma', 4)[0].includes('6 meses')); assert.ok(A.alertasCondicao('itu', 1)[0].includes('2 meses'));
  assert.ok(A.alertasCondicao('pac', 1)[0].includes('2 meses')); assert.ok(A.alertasCondicao('pac', 72)[0].includes('5 anos'));
  assert.equal(A.alertasCondicao('oma', 30).length, 0); assert.equal(A.alertasCondicao('oma', null).length, 0);
  assert.equal(A.idadeMeses('1', '6'), 18); assert.equal(A.idadeMeses('', ''), null); assert.equal(A.idadeMeses('', '5'), 5);
});

test('Campos em branco ou inválidos: nenhum NaN', () => {
  const semNaN = o => assert.ok(!/NaN|undefined|Infinity/.test(JSON.stringify(o, (k, v) => typeof v === 'number' && !isFinite(v) ? String(v) : v)));
  for (const c of A.COND) for (const e of c.esquemas) for (const x of ['', 'abc', '0', null, undefined]) {
    const r = A.calc(e, { peso: x, dose: x, tomadas: x, conc: x, dias: x, frasco: x, arredondar: true });
    semNaN(r); assert.equal(A.receita(e, r, { tomadas: x, dias: x, conc: x }), '');
  }
  semNaN(A.calc(A.LIVRE[0]));
});

test('Consistência dos dados com as fontes', () => {
  for (const e of [...A.COND.flatMap(c => c.esquemas), ...A.LIVRE]) {
    assert.ok(A.MED[e.med], e.med); assert.ok(A.FONTES[e.fonte], e.fonte); assert.ok(e.pag);
    if (!e.fixa) { assert.ok(e.min > 0 && e.max >= e.min); assert.ok(e.tomadas.length && e.tomadas.every(t => [1, 2, 3, 4].includes(t))); }
  }
  // Valores transcritos, conferidos um a um com os documentos
  const linha = (c, m, p) => A.resumo(esq(c, m, p));
  assert.equal(linha('oma', 'amoxicilina'), '50–90 mg/kg/dia de 8/8 h, máx. 500 mg/dose por 5–7 dias (menores de 2 anos: 10 dias)');
  assert.equal(linha('faringo', 'amoxicilina'), '50 mg/kg/dia de 8/8 h, máx. 500 mg/dose por 10 dias');
  assert.equal(linha('faringo', 'azitromicina'), '12 mg/kg/dia 1 vez ao dia, máx. 500 mg/dia por 5 dias');
  assert.equal(linha('rsa', 'amoxicilina'), '50 mg/kg/dia de 8/8 h por 5–7 dias');
  // Opções de 12/12 h, cada uma com a sua fonte
  const doze = (c, f) => A.COND.find(x => x.id === c).esquemas.find(e => e.med === 'amoxicilina' && e.fonte === f);
  assert.equal(A.resumo(doze('oma', 'J')), '80–90 mg/kg/dia de 12/12 h por 5–7 dias (menores de 2 anos: 10 dias)');
  assert.equal(A.resumo(doze('oma', 'H')), '40–50 mg/kg/dia de 12/12 h ou de 8/8 h por 10 dias');
  assert.equal(A.resumo(doze('faringo', 'G')), '30–50 mg/kg/dia de 12/12 h ou de 8/8 h por 10 dias');
  assert.equal(A.resumo(doze('faringo', 'I')), '50 mg/kg/dia de 12/12 h ou 1 vez ao dia, máx. 1.000 mg/dia por 10 dias');
  assert.equal(A.resumo(doze('rsa', 'H')), '40–50 mg/kg/dia de 12/12 h ou de 8/8 h por 7–10 dias');
  // Mesma dose diária em menos tomadas: 12 kg, 50 mg/kg/dia, 50 mg/mL -> 6 mL de 12/12 h (em vez de 4 mL de 8/8 h)
  const r12 = A.calc(doze('faringo', 'G'), { peso: '12', dose: '50', tomadas: 2, conc: '50', dias: '10' });
  assert.equal(A.fmt(r12.ml, 1), '6,0');
  // IDSA: teto de 1.000 mg/dia limita a tomada de 12/12 h a 500 mg
  const r40 = A.calc(doze('faringo', 'I'), { peso: '40', dose: '50', tomadas: 2, conc: '50', dias: '10' });
  assert.equal(Math.round(r40.porTomada), 500);
  assert.equal(linha('pac', 'amoxicilina'), '50 mg/kg/dia de 8/8 h ou de 12/12 h, máx. 4.000 mg/dia por 7 dias');
  assert.equal(linha('pac', 'azitromicina'), '10 mg/kg/dia 1 vez ao dia por 5 dias');
  assert.equal(linha('pac', 'eritromicina'), '40 mg/kg/dia de 6/6 h, máx. 2.000 mg/dia por 7–10 dias');
  assert.equal(linha('itu', 'cefalexina'), '50 mg/kg/dia de 6/6 h ou de 8/8 h por 5–7 dias');
  assert.equal(linha('itu', 'smxtmp'), '8–12 mg/kg/dia de 12/12 h por 5–7 dias');
  assert.equal(linha('impetigo', 'cefalexina'), '25–50 mg/kg/dia de 6/6 h, máx. 4.000 mg/dia por 7 dias');
  assert.equal(linha('celulite', 'cefalexina'), '100 mg/kg/dia de 6/6 h, máx. 1.000 mg/dose por 5–7 dias');
  // Apresentações líquidas da REMUME São Paulo (set/2026) e atalhos da Rename 2024
  const conc = m => A.MED[m].conc, alt = m => A.MED[m].concAlt;
  assert.deepEqual(['amoxicilina', 'azitromicina', 'cefalexina', 'claritromicina', 'smxtmp', 'metronidazol'].map(conc), [50, 40, 50, 50, 8, 25]);
  assert.deepEqual(['amoxclav', 'eritromicina', 'nitrofurantoina', 'clindamicina', 'cefuroxima', 'cefaclor', 'penicilinav'].map(conc), [null, null, null, null, null, null, null]);
  assert.deepEqual(['amoxclav', 'eritromicina', 'nitrofurantoina'].map(alt), [50, 50, 5]);
  assert.deepEqual(Object.keys(A.MED).filter(m => !A.MED[m].remume).sort(), ['amoxclav', 'cefaclor', 'cefuroxima', 'eritromicina', 'penicilinav']);
});
