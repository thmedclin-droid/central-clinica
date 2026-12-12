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
const casos = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados', 'oms-referencia.json'), 'utf8'));
const pct = r => +(r * 100).toFixed(1);

test('reproduz os 200 casos de referência do programa dos autores (com e sem laboratório)', () => {
  assert.equal(casos.length, 200);
  for (const c of casos) {
    const cal = { lab: { chd: [c.cal[0], c.cal[1]], stroke: [c.cal[2], c.cal[3]] }, nonlab: { chd: [c.cal[4], c.cal[5]], stroke: [c.cal[6], c.cal[7]] } };
    assert.ok(Math.abs(R.riscoOMS({ modelo: 'lab', sexo: c.sexo, idade: c.idade, pas: c.pas, colMmol: c.colMmol, fuma: c.fuma, dm: c.dm }, cal) - c.lab) < 1e-9);
    assert.ok(Math.abs(R.riscoOMS({ modelo: 'nonlab', sexo: c.sexo, idade: c.idade, pas: c.pas, imc: c.imc, fuma: c.fuma }, cal) - c.nonlab) < 1e-9);
  }
});
test('parâmetros embutidos: região América Latina Tropical, 2017', () => {
  assert.equal(R.CAL.m.lab.chd[0], -0.8861995935440063);
  assert.equal(R.CAL.f.nonlab.stroke[1], 0.524005651473999);
});
test('com colesterol usa o modelo com laboratório; sem ele, o modelo com IMC', () => {
  const a = R.calcular({ idade: '55', sexo: 'm', pas: '150', col: '240', fuma: true });
  assert.equal(a.modelo, 'lab'); assert.equal(pct(a.risco), 10.0);
  const b = R.calcular({ idade: '55', sexo: 'm', pas: '150', peso: '85', altura: '172', fuma: true });
  assert.equal(b.modelo, 'nonlab'); assert.equal(pct(b.risco), 10.0); assert.equal(+b.imc.toFixed(1), 28.7);
  const c = R.calcular({ idade: '62', sexo: 'f', pas: '138', col: '210', dm: true });
  assert.equal(pct(c.risco), 8.4);
});
test('vírgula ou ponto; campos em branco e inválidos não calculam nem geram NaN', () => {
  assert.equal(R.calcular({ idade: '55', sexo: 'm', pas: '150', peso: '85,0', altura: '172' }).modelo, 'nonlab');
  const v = R.calcular({});
  assert.equal(v.risco, null); assert.deepEqual(Array.from(v.falta), ['sexo', 'idade', 'PA sistólica', 'colesterol total ou peso e altura']);
  assert.equal(R.calcular({ idade: 'abc', sexo: 'm', pas: '150', col: '200' }).risco, null);
  assert.equal(R.fmt(null), '—');
});
test('fora de 40 a 80 anos o escore não é calculado', () => {
  for (const i of ['39', '81']) { const r = R.calcular({ idade: i, sexo: 'f', pas: '130', col: '200' }); assert.equal(r.risco, null); assert.equal(r.alertas.length, 1); }
  assert.notEqual(R.calcular({ idade: '40', sexo: 'f', pas: '130', col: '200' }).risco, null);
  assert.notEqual(R.calcular({ idade: '80', sexo: 'f', pas: '130', col: '200' }).risco, null);
});
test('HEARTS: alto risco por condição ou por escore ≥ 10%', () => {
  assert.equal(R.classificar({}, 0.0999).alto, false);
  const e = R.classificar({}, 0.10); assert.equal(e.alto, true); assert.equal(e.grupo, 'escore');
  assert.equal(R.classificar({ dm: true }, 0.03).grupo, 'dmdrc');
  assert.equal(R.classificar({ drc: true }, null).grupo, 'dmdrc');
  assert.equal(R.classificar({ dcv: true, dm: true }, 0.2).grupo, 'dcv');
  assert.equal(R.classificar({}, null).definido, false);
});
test('HEARTS: metas e limiares conforme a classificação', () => {
  const a = R.metas(true), b = R.metas(false);
  assert.equal(a.pa, '< 130/80 mmHg'); assert.equal(a.diagnostico, '≥ 130/80 mmHg'); assert.equal(a.ldl, '< 70 mg/dL'); assert.equal(a.retorno, 'a cada 3 meses');
  assert.equal(b.pa, '< 140/90 mmHg'); assert.equal(b.diagnostico, '≥ 140/90 mmHg'); assert.equal(b.ldl, '< 100 mg/dL'); assert.equal(b.retorno, 'a cada 6 meses');
  assert.equal(R.pressaoNaMeta('138', '88', false), true); assert.equal(R.pressaoNaMeta('138', '88', true), false);
  assert.equal(R.pressaoNaMeta('128', '80', true), false); assert.equal(R.pressaoNaMeta('128', '', true), true); assert.equal(R.pressaoNaMeta('', '', true), null);
});
test('HEARTS: tratamento complementar e passos do protocolo', () => {
  const t = Object.fromEntries(Array.from(R.TRATAMENTO).map(x => [x.nome, x]));
  assert.equal(t['Atorvastatina'].dcv, '80 mg/dia'); assert.equal(t['Atorvastatina'].dmdrc, '20 mg/dia'); assert.equal(t['Atorvastatina'].escore, '20 mg/dia');
  assert.equal(t['Empagliflozina'].dmdrc, '10 mg/dia'); assert.equal(t['Empagliflozina'].escore, '—');
  assert.equal(t['Ácido acetilsalicílico'].dcv, '81 mg/dia'); assert.equal(t['Ácido acetilsalicílico'].dmdrc, '—');
  assert.equal(R.PASSOS.length, 6);
});
test('texto para o prontuário: maiúsculas, só dados informados, sem tratamento', () => {
  const e = { idade: '58', sexo: 'm', pas: '152', pad: '94', col: '228', peso: '88', altura: '174', cintura: '104', fuma: true };
  const c = R.calcular(e), k = R.classificar(e, c.risco), t = R.texto(e, c, k);
  assert.equal(t, t.toUpperCase());
  for (const x of ['IDADE: 58 ANOS | SEXO: MASCULINO', 'PA: 152/94 MMHG (REF. IDEAL < 120/80)', 'CT: 228 MG/DL (REF. < 190)', 'IMC: 29,1 KG/M² (REF. 18,5 A 24,9)', 'CIRCUNFERÊNCIA ABDOMINAL: 104,0 CM | RELAÇÃO CINTURA-ESTATURA: 0,60', 'TABAGISMO: SIM | DIABETES: NÃO', 'ESCORE OMS, RISCO EM 10 ANOS: 11,1% (MODELO COM LABORATÓRIO; ALTO RISCO SE ≥ 10%)', 'CLASSIFICAÇÃO HEARTS: ALTO RISCO (ESCORE DE RISCO ≥ 10%)', 'META DE PA: < 130/80 MMHG (PA INFORMADA ACIMA DA META)', 'ACOMPANHAMENTO (HEARTS): A CADA 3 MESES']) assert.ok(t.includes(x), x);
  assert.ok(!/ATORVASTATINA|EMPAGLIFLOZINA|VALSARTANA|NAN|UNDEFINED/.test(t));
  const e2 = { idade: '35', sexo: 'f', pas: '118' }, c2 = R.calcular(e2), t2 = R.texto(e2, c2, R.classificar(e2, c2.risco));
  assert.ok(t2.includes('RISCO EM 10 ANOS: NÃO CALCULADO') && !t2.includes('CLASSIFICAÇÃO') && !t2.includes('CIRCUNFERÊNCIA') && !t2.includes('CT:'));
});
test('relação cintura-estatura é só a divisão, sem classificação', () => {
  assert.equal(+R.calcular({ cintura: '87', altura: '174' }).rce.toFixed(2), 0.5);
  assert.equal(R.calcular({ cintura: '87' }).rce, null);
});

// ---- PREVENT e categorias da SBC 2025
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
test('valores de referência ao lado de cada parâmetro', () => {
  const e = { ...base, pad: '94', ldl: '150', peso: '88', altura: '174', cintura: '104' }, c = R.calcular(e), k = R.classificar(e, c.risco), sb = R.sbc(e);
  const t = Object.fromEntries(Array.from(R.referencias(e, c, k, sb)).map(x => [x.nome, x]));
  assert.equal(t['Colesterol total'].ref, '< 190 mg/dL'); assert.equal(t['Colesterol total'].ok, false);
  assert.equal(t['HDL-c'].ref, '> 40 mg/dL'); assert.equal(t['HDL-c'].ok, false);
  assert.equal(t['LDL-c'].ref, '< 100 mg/dL (risco intermediário)'); assert.equal(t['LDL-c'].ok, false);
  assert.equal(t['Não-HDL-c'].valor, '190 mg/dL'); assert.equal(t['TFGe'].ok, true);
  assert.equal(t['PA sistólica'].ref, 'ideal < 120; meta < 130'); assert.equal(t['PA diastólica'].ref, 'ideal < 80; meta < 80');
  assert.equal(t['IMC'].ref, '18,5 a 24,9 kg/m²'); assert.equal(t['Circunferência abdominal'].ok, null);
  const v = Array.from(R.referencias({}, R.calcular({}), R.classificar({}, null), R.sbc({}))); assert.ok(v.every(x => x.valor === '—' && x.ok === null));
  const tx = R.texto(e, c, k, sb);
  assert.ok(tx.includes('ESCORE PREVENT, EVENTO ATEROSCLERÓTICO EM 10 ANOS: 9,5%') && tx.includes('CATEGORIA DE RISCO SBC 2025: INTERMEDIÁRIO') && tx.includes('METAS SBC: LDL-C < 100 MG/DL | NÃO-HDL-C < 130 MG/DL') && tx === tx.toUpperCase());
});
