// Testes do motor da calculadora de função renal e medicamentos. Dados fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'funcao-renal', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const R = ctx.module.exports;

test('CKD-EPI 2021: contas feitas à mão com a equação', () => {
  // homem, 50 anos, Cr 1,0: 142 × (1/0,9)^-1,2 × 0,9938^50
  assert.ok(Math.abs(R.ckd2021(1.0, 50, 'm') - 142 * Math.pow(1 / 0.9, -1.2) * Math.pow(0.9938, 50)) < 1e-9);
  // mulher, 30 anos, Cr 0,6: 142 × (0,6/0,7)^-0,241 × 0,9938^30 × 1,012
  assert.ok(Math.abs(R.ckd2021(0.6, 30, 'f') - 142 * Math.pow(0.6 / 0.7, -0.241) * Math.pow(0.9938, 30) * 1.012) < 1e-9);
  assert.equal(Math.round(R.ckd2021(1.0, 50, 'm')), 92); assert.equal(Math.round(R.ckd2021(1.0, 50, 'f')), 69); assert.equal(Math.round(R.ckd2021(2.4, 70, 'm')), 28);
});
test('equação impressa no PCDT (CKD-EPI 2009), com e sem o fator de raça', () => {
  assert.ok(Math.abs(R.ckd2009(1.0, 50, 'm', false) - 141 * Math.pow(1 / 0.9, -1.209) * Math.pow(0.993, 50)) < 1e-9);
  assert.ok(Math.abs(R.ckd2009(0.6, 30, 'f', true) - 141 * Math.pow(0.6 / 0.7, -0.329) * Math.pow(0.993, 30) * 1.018 * 1.159) < 1e-9);
});
test('categorias por TFG', () => {
  for (const [t, id] of [[120, 'G1'], [90, 'G1'], [89, 'G2'], [60, 'G2'], [59, 'G3a'], [45, 'G3a'], [44, 'G3b'], [30, 'G3b'], [29, 'G4-G5'], [8, 'G4-G5']]) assert.equal(R.estagio(t).id, id, String(t));
  assert.equal(R.estagio(59.6).id, 'G2'); assert.equal(R.estagio(null), null);
});
test('cálculo completo, albuminúria e critério de DRC', () => {
  const a = R.calcular({ cr: '2,4', idade: '70', sexo: 'm', rac: '350' });
  assert.equal(Math.round(a.tfg), 28); assert.equal(a.estagio.id, 'G4-G5'); assert.equal(a.drc, true); assert.ok(a.alb.startsWith('muito aumentada'));
  const b = R.calcular({ cr: '0.8', idade: '40', sexo: 'f', rac: '12' }); assert.equal(b.drc, false); assert.ok(b.alb.startsWith('normal'));
  assert.equal(R.calcular({ cr: '0,8', idade: '40', sexo: 'f', rac: '30' }).drc, true);
  assert.ok(R.albuminuria(299).startsWith('moderadamente')); assert.ok(R.albuminuria(300).startsWith('muito'));
});
test('campos em branco, inválidos e menores de 18 anos não calculam', () => {
  const v = R.calcular({}); assert.equal(v.tfg, null); assert.deepEqual(Array.from(v.falta), ['creatinina', 'idade', 'sexo']); assert.equal(v.drc, null);
  assert.equal(R.calcular({ cr: 'abc', idade: '50', sexo: 'm' }).tfg, null);
  const m = R.calcular({ cr: '0,5', idade: '12', sexo: 'm' }); assert.equal(m.tfg, null); assert.equal(m.alertas.length, 1);
  assert.equal(R.calcular({ cr: '0', idade: '50', sexo: 'm' }).tfg, null);
});
test('regras do PCDT por faixa de TFG', () => {
  const ap = t => Array.from(R.regras(t)).map(x => x.aplica);
  assert.deepEqual(ap(60), [false, false, false, false, false]);
  assert.deepEqual(ap(45), [true, false, false, false, false]);
  assert.deepEqual(ap(30), [true, false, false, false, false]);
  assert.deepEqual(ap(29), [false, true, true, false, false]);
  assert.deepEqual(ap(25), [false, true, true, true, false]);
  assert.deepEqual(ap(24), [false, true, true, true, true]);
  assert.deepEqual(ap(null), [null, null, null, null, null]);
});
test('medicamentos do guia: busca sem acento e destaque só quando o texto cita limite', () => {
  assert.equal(R.MED.length, 49);
  assert.equal(R.medicamentos('', null).length, 49);
  const n = Array.from(R.medicamentos('nitrofurantoina', 55)); assert.equal(n.length, 1); assert.equal(n[0].tipo, 'Contraindicação'); assert.equal(n[0].aplica, true); assert.equal(n[0].pag, 92);
  assert.equal(R.medicamentos('nitrofurantoína', 60)[0].aplica, false);
  assert.equal(R.medicamentos('ibuprofeno', 29)[0].aplica, true); assert.equal(R.medicamentos('ibuprofeno', 30)[0].aplica, false);
  const m = Array.from(R.medicamentos('METFORMINA', 20)); assert.equal(m.length, 2); assert.ok(m.every(x => x.aplica === null));
  assert.equal(R.medicamentos('zzz', 50).length, 0);
  for (const x of Array.from(R.MED)) assert.ok(x.nome && x.texto && x.pag > 0 && ['Contraindicação', 'Precaução'].includes(x.tipo));
});
test('texto para o prontuário', () => {
  const e = { cr: '2,4', idade: '70', sexo: 'm', rac: '350' }, t = R.texto(e, R.calcular(e));
  assert.equal(t, t.toUpperCase());
  for (const x of ['CREATININA: 2,40 MG/DL | IDADE: 70 ANOS | SEXO: MASCULINO', 'TFGE (CKD-EPI 2021): 28 ML/MIN/1,73 M² (REF. ≥ 60)', 'CATEGORIA: G4-G5', 'RELAÇÃO ALBUMINA-CREATININA: 350,0 MG/G (REF. < 30), MUITO AUMENTADA']) assert.ok(t.includes(x), x);
  assert.ok(!t.includes('A CONFIRMAR'), 'sem frase de sugestão no texto');
  assert.ok(!R.texto({ idade: '50' }, R.calcular({ idade: '50' })).includes('TFGE')); // dado em branco não entra no texto
});
