// Testes do motor da calculadora de risco cardiovascular (OMS/HEARTS). Dados fictícios.
// Lê o motor de dentro do index.html, sem duplicar fórmulas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'risco-cardiovascular', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const R = ctx.module.exports;
const P = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados', 'prevent-base-10anos.json'), 'utf8'));
test('PREVENT: reproduz o exemplo publicado nos cinco desfechos e usa os coeficientes do desfecho aterosclerótico', () => {
  for (const [d, v] of Object.entries(P.exemplo.esperado)) assert.equal(+R.prevent(P.exemplo.entrada, P.coef['female_' + d]).toFixed(3), v, d);
  assert.deepEqual(Array.from(R.PREV.f), P.coef.female_ascvd); assert.deepEqual(Array.from(R.PREV.m), P.coef.male_ascvd);
  assert.equal(+R.prevent(P.exemplo.entrada).toFixed(3), 0.092);
});
const base = { idade: '58', sexo: 'm', pas: '152', col: '228', hdl: '38', tfg: '82', fuma: true };
test('SBC: categoria pelo escore e metas da Tabela 3.1', () => {
  const r = R.sbc(base);
  assert.equal(+(r.risco * 100).toFixed(1), 9.5); assert.equal(r.cat, 'intermediario'); assert.equal(r.naoHdl, 190);
  assert.equal(R.CAT.baixo.ldl, '< 115 mg/dL'); assert.equal(R.CAT.intermediario.ldl, '< 100 mg/dL'); assert.equal(R.CAT.alto.ldl, '< 70 mg/dL'); assert.equal(R.CAT.muitoalto.ldl, '< 50 mg/dL');
  assert.equal(R.CAT.baixo.naoHdl, '< 145 mg/dL'); assert.equal(R.CAT.intermediario.naoHdl, '< 130 mg/dL'); assert.equal(R.CAT.alto.naoHdl, '< 100 mg/dL'); assert.equal(R.CAT.muitoalto.naoHdl, '< 80 mg/dL');
  const jovem = R.sbc({ idade: '35', sexo: 'f', pas: '112', col: '170', hdl: '60', tfg: '100' }); assert.equal(jovem.cat, 'baixo'); assert.ok(jovem.risco < 0.05);
});
test('SBC: agravante, LDL e diabetes elevam a categoria; doença estabelecida é muito alto', () => {
  assert.equal(R.sbc({ ...base, agravante: true }).cat, 'alto');
  assert.equal(R.sbc({ idade: '35', sexo: 'f', pas: '112', col: '170', hdl: '60', tfg: '100', agravante: true }).cat, 'intermediario');
  assert.equal(R.sbc({ idade: '35', sexo: 'f', pas: '112', col: '250', hdl: '60', tfg: '100', ldl: '165' }).cat, 'intermediario');
  assert.equal(R.sbc({ idade: '35', sexo: 'f', pas: '112', col: '280', hdl: '60', tfg: '100', ldl: '190' }).cat, 'alto');
  assert.equal(R.sbc({ idade: '49', sexo: 'm', pas: '120', col: '180', hdl: '50', tfg: '95', dm: true }).cat, 'intermediario');
  assert.equal(R.sbc({ idade: '50', sexo: 'm', pas: '120', col: '180', hdl: '50', tfg: '95', dm: true }).cat, 'alto');
  assert.equal(R.sbc({ idade: '55', sexo: 'f', pas: '120', col: '180', hdl: '50', tfg: '95', dm: true }).cat, 'intermediario');
  assert.equal(R.sbc({ idade: '56', sexo: 'f', pas: '120', col: '180', hdl: '50', tfg: '95', dm: true }).cat, 'alto');
  const d = R.sbc({ ...base, dcv: true }); assert.equal(d.cat, 'muitoalto'); assert.equal(d.risco, null);
});
test('SBC: sem HDL ou TFGe não calcula; fora dos limites do escore avisa', () => {
  const a = R.sbc({ idade: '58', sexo: 'm', pas: '152', col: '228' }); assert.equal(a.risco, null); assert.deepEqual(Array.from(a.falta), ['HDL-c', 'TFGe']); assert.equal(a.cat, null);
  for (const x of [{ idade: '29' }, { idade: '80' }, { pas: '185' }, { col: '330' }, { hdl: '15' }, { tfg: '10' }]) { const r = R.sbc({ ...base, ...x }); assert.equal(r.risco, null); assert.ok(r.alertas[0].includes('fora dos limites')); }
});
test('vírgula ou ponto; campos em branco e inválidos não calculam nem geram NaN', () => {
  assert.equal(R.num('1,5'), 1.5); assert.equal(R.num('1.5'), 1.5); assert.equal(R.num(''), null); assert.equal(R.num('abc'), null);
  const v = R.sbc({}); assert.equal(v.risco, null); assert.equal(v.cat, null);
  const x = R.sbc({ ...base, pas: 'abc' }); assert.equal(x.risco, null);
  assert.ok(!R.texto({ pas: 'abc' }, x).includes('NaN'));
});
test('valores de referência: lipídios pela SBC (Tabela 3.1) e cintura pelo PCDT de obesidade', () => {
  const e = { ...base, pad: '94', ldl: '150', peso: '88', altura: '174', cintura: '104' }, sb = R.sbc(e);
  const L = Array.from(R.referencias(e, sb)), t = Object.fromEntries(L.map(x => [x.nome, x]));
  assert.deepEqual(L.map(x => x.nome), ['Colesterol total', 'HDL-c', 'LDL-c', 'Não-HDL-c', 'Circunferência abdominal']);
  assert.equal(t['Circunferência abdominal'].ref, '< 94 cm (PCDT de obesidade)'); assert.equal(t['Circunferência abdominal'].ok, false);
  assert.equal(t['Colesterol total'].ref, '< 190 mg/dL'); assert.equal(t['Colesterol total'].ok, false);
  assert.equal(t['HDL-c'].ref, '> 40 mg/dL'); assert.equal(t['HDL-c'].ok, false);
  assert.equal(t['LDL-c'].ref, '< 100 mg/dL (risco intermediário)'); assert.equal(t['LDL-c'].ok, false);
  assert.equal(t['Não-HDL-c'].valor, '190 mg/dL'); assert.equal(t['Não-HDL-c'].ok, false);
  const v = Array.from(R.referencias({}, R.sbc({}))); assert.ok(v.every(x => x.valor === '—' && x.ok === null));
});
test('texto para o prontuário: maiúsculas, só SBC, sem OMS, HEARTS nem tratamento', () => {
  const e = { ...base, pad: '94', ldl: '150', peso: '88', altura: '174', cintura: '104' }, tx = R.texto(e, R.sbc(e));
  assert.equal(tx, tx.toUpperCase());
  assert.ok(tx.includes('ESCORE PREVENT (EVENTO ATEROSCLERÓTICO EM 10 ANOS): 9,5%'));
  assert.ok(tx.includes('CATEGORIA DE RISCO: INTERMEDIÁRIO')); assert.ok(tx.includes('METAS: LDL-C < 100 MG/DL | NÃO-HDL-C < 130 MG/DL'));
  assert.ok(tx.includes('PA: 152/94 MMHG') && tx.includes('IMC: 29,1 KG/M²') && tx.includes('CIRCUNFERÊNCIA ABDOMINAL: 104,0 CM'));
  assert.ok(!/OMS|HEARTS|ATORVASTATINA|ALTO RISCO \(/.test(tx)); assert.equal(tx.split('\n').length, 9);
  assert.ok(tx.includes('CIRCUNFERÊNCIA ABDOMINAL: 104,0 CM (REF. < 94 CM)') && tx.includes('MARCADOR DE RISCO CARDIOMETABÓLICO (CIRCUNFERÊNCIA ABDOMINAL): RISCO CARDIOVASCULAR SIGNIFICATIVAMENTE ELEVADO (≥ 102 CM)'));
  assert.ok(!R.texto({ ...e, cintura: '' }, R.sbc(e)).includes('MARCADOR'));
  const p = R.texto({ idade: '50' }, R.sbc({ idade: '50' })); assert.ok(p.includes('CATEGORIA DE RISCO: NÃO DEFINIDA') && !p.includes('PA:') && !p.includes('NaN'));
});
test('antropometria: IMC e relação cintura-estatura são só as contas, sem classificação', () => {
  const a = R.antropometria({ peso: '88', altura: '174', cintura: '104' }); assert.equal(+a.imc.toFixed(1), 29.1); assert.equal(+a.rce.toFixed(2), 0.6);
  const b = R.antropometria({}); assert.equal(b.imc, null); assert.equal(b.rce, null);
});
test('a página não contém mais os escores da OMS nem a via HEARTS', () => {
  assert.ok(!/OMS|HEARTS|WHORisk|Kaptoge/.test(html)); assert.deepEqual(Object.keys(R.FONTES), ['D', 'E', 'F']);
});
test('circunferência abdominal: pontos de corte fixos por sexo (PCDT de Sobrepeso e Obesidade, Quadro 3)', () => {
  assert.deepEqual({ ...R.CINTURA.f }, { elev: 80, sig: 88 }); assert.deepEqual({ ...R.CINTURA.m }, { elev: 94, sig: 102 });
  const n = (sexo, cintura) => R.cintura({ sexo, cintura }).nivel;
  assert.equal(n('m', '93,9'), 0); assert.equal(n('m', '94'), 1); assert.equal(n('m', '101,9'), 1); assert.equal(n('m', '102'), 2);
  assert.equal(n('f', '79,9'), 0); assert.equal(n('f', '80'), 1); assert.equal(n('f', '87,9'), 1); assert.equal(n('f', '88'), 2);
  assert.equal(n(undefined, '100'), null); assert.equal(n('m', ''), null); assert.equal(n('m', 'abc'), null);
  assert.equal(R.cintura({ sexo: 'f', cintura: '90' }).rotulo, 'risco cardiovascular significativamente elevado (≥ 88 cm)');
  assert.equal(R.cintura({ sexo: 'f' }).ref, '< 80 cm'); assert.ok(!html.includes('etnia'));
});
