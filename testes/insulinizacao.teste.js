// Testes do motor da calculadora de insulinização no DM2 (dados fictícios).
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'insulinizacao-dm2', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const I = ctx.module.exports;
const arr = a => Array.from(a);

test('Metas do Quadro 6 por perfil', () => {
  assert.deepEqual(arr(I.perfil('adulto').jejum), [80, 130]); assert.equal(I.perfil('adulto').a1c, 7);
  assert.equal(I.perfil('idoso').a1c, 7.5); assert.deepEqual(arr(I.perfil('comprometido').jejum), [90, 150]);
  assert.deepEqual(arr(I.perfil('muito').jejum), [100, 180]); assert.deepEqual(arr(I.perfil('muito').deitar), [110, 200]);
  assert.equal(I.perfil('muito').a1c, null);
});

test('Indicação de basal e bolus por hiperglicemia', () => {
  assert.equal(I.indicacao('9', '299').length, 0); assert.equal(I.indicacao('9,1', '').length, 1);
  assert.equal(I.indicacao('', '300').length, 1); assert.equal(I.indicacao('10', '320').length, 2);
});

test('Dose inicial: 10 U ou 0,1 a 0,2 U/kg', () => {
  const i = I.inicio('80'); assert.equal(i.fixa, 10); assert.equal(i.min, 8); assert.equal(i.max, 16);
  assert.equal(I.inicio('').min, null); assert.equal(I.inicio('abc').max, null);
});

test('Titulação da NPH noturna pela glicemia de jejum', () => {
  let r = I.titularNoite({ dose: '10', gj: '160', perfil: 'adulto' }); assert.equal(r.acao, 'aumentar'); assert.deepEqual(arr(r.nova), [12, 12]);
  r = I.titularNoite({ dose: '10', gj: '130', perfil: 'adulto' }); assert.equal(r.acao, 'manter');
  r = I.titularNoite({ dose: '10', gj: '69', perfil: 'adulto' }); assert.equal(r.acao, 'reduzir'); assert.deepEqual(arr(r.nova), [6, 8]);
  r = I.titularNoite({ dose: '10', gj: '120', hipo: true, perfil: 'adulto' }); assert.equal(r.acao, 'reduzir');
  r = I.titularNoite({ dose: '10', gj: '75', perfil: 'adulto' }); assert.equal(r.acao, 'avaliar'); assert.equal(r.nova, null);
  // Idoso comprometido: meta de jejum 90 a 150
  assert.equal(I.titularNoite({ dose: '10', gj: '145', perfil: 'comprometido' }).acao, 'manter');
  assert.equal(I.titularNoite({ dose: '10', gj: '145', perfil: 'adulto' }).acao, 'aumentar');
  assert.equal(I.titularNoite({ dose: '', gj: '', perfil: 'adulto' }).acao, null);
  assert.deepEqual(arr(I.titularNoite({ dose: '3', gj: '60', perfil: 'adulto' }).nova), [0, 1]);
});

test('Titulação da NPH da manhã pela glicemia antes do jantar', () => {
  let r = I.titularManha({ dose: '12', gjantar: '170' }); assert.equal(r.acao, 'aumentar'); assert.deepEqual(arr(r.nova), [13, 15]);
  assert.equal(I.titularManha({ dose: '12', gjantar: '100' }).acao, 'manter');
  assert.equal(I.titularManha({ dose: '12', gjantar: '70' }).acao, 'avaliar');
});

test('Segunda dose: 80% da noturna, 2/3 pela manhã e 1/3 antes de dormir', () => {
  const s = I.segundaDose('30'); assert.equal(s.total, 24); assert.equal(Math.round(s.manha), 16); assert.equal(Math.round(s.noite), 8);
  assert.equal(I.segundaDose(''), null); assert.equal(I.segundaDose('0'), null);
});

test('Bolus de correção: exemplo do Quadro 7', () => {
  const c = I.correcao({ glicemia: '190', limite: '130', fc: '50', prandial: '7' });
  assert.equal(I.fmt(c.correcao, 1), '1,2'); assert.equal(I.fmt(c.total, 1), '8,2'); assert.equal(c.arredondado, 8);
  assert.equal(I.correcao({ glicemia: '100', limite: '130', fc: '50', prandial: '7' }).correcao, 0);
  assert.equal(I.correcao({ glicemia: '190', limite: '', fc: '50' }), null);
  assert.equal(I.fatorCorrecao('36'), 50); assert.equal(I.fatorCorrecao(''), null);
});

test('Algoritmo de correção do Quadro 8', () => {
  const casos = [[49, -2], [50, -1], [69, -1], [70, 0], [130, 0], [131, 1], [180, 1], [181, 2], [230, 2], [231, 3], [280, 3], [281, 4], [330, 4], [331, 5]];
  for (const [g, e] of casos) assert.equal(I.algoritmo(String(g)), e, String(g));
  assert.equal(I.algoritmo(''), null);
});

test('Doses totais e limites por peso', () => {
  let t = I.totais({ peso: '80', noite: '20', manha: '10', regular: '10' });
  assert.equal(t.basal, 30); assert.equal(t.dtdi, 40); assert.equal(I.fmt(t.basalKg, 2), '0,38'); assert.equal(t.alertas.length, 0);
  t = I.totais({ peso: '80', noite: '30', manha: '14' }); assert.equal(t.alertas.length, 1); assert.match(t.alertas[0].texto, /0,5 U\/kg/);
  t = I.totais({ peso: '80', noite: '40', manha: '24' }); assert.match(t.alertas[0].texto, /0,75/);
  assert.equal(I.totais({ peso: '80' }).dtdi, null); assert.equal(I.totais({ noite: '20' }).basalKg, null);
  assert.equal(I.EXCESSO.length, 6);
});

test('Glargina: elegibilidade e conversão da NPH (exemplo da nota técnica)', () => {
  // NPH 20 U pela manhã e 10 U à noite: 30 x 0,8 = 24 U, no horário da maior dose
  let g = I.glargina({ manha: '20', noite: '10', idade: '72' });
  assert.equal(g.total, 30); assert.equal(g.dose, 24); assert.match(g.horario, /manhã/); assert.equal(g.elegivel, true);
  g = I.glargina({ noite: '18', idade: '69' }); assert.equal(g.dose, 18); assert.match(g.horario, /manter/); assert.equal(g.elegivel, false);
  assert.equal(I.glargina({ noite: '18', idade: '70' }).elegivel, true);
  assert.match(I.glargina({ manha: '10', noite: '16' }).horario, /noite/);
  g = I.glargina({ peso: '80' }); assert.equal(g.dose, null); assert.deepEqual(arr(g.inicio), [8, 16]); assert.equal(g.elegivel, null);
  assert.equal(I.glargina({}).inicio, null);
  assert.equal(I.GLARGINA_PRINCIPIOS.length, 5); assert.equal(I.GLARGINA_PRIORIDADE.length, 7);
});
