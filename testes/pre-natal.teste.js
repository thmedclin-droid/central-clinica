// Testes do motor da calculadora de pré-natal (dados fictícios).
// Lê o motor de dentro do index.html, sem duplicar regras.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs'), path = require('path'), vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'pre-natal', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const P = ctx.module.exports;

test('Datação pela DUM: IG, DPP e trimestre', () => {
  const d = P.datar({ hoje: '2026-12-12', dum: '2026-06-20' });
  assert.equal(d.igDias, 175); assert.equal(P.igTexto(d.igDias), '25 semanas');
  assert.equal(P.dataBR(d.dpp), '27/03/2027'); assert.equal(d.tri, 2); assert.equal(d.base, 'dum');
  assert.equal(P.igTexto(P.datar({ hoje: '2026-12-15', dum: '2026-06-20' }).igDias), '25 semanas e 3 dias');
  assert.equal(P.datar({ hoje: '2026-09-25', dum: '2026-06-20' }).tri, 1);  // 13 semanas e 6 dias
  assert.equal(P.datar({ hoje: '2026-09-26', dum: '2026-06-20' }).tri, 2);  // 14 semanas
  assert.equal(P.datar({ hoje: '2027-01-02', dum: '2026-06-20' }).tri, 3);  // 28 semanas
});

test('Datação pela ultrassonografia e escolha da base', () => {
  // USG em 01/09/2026 com 10 semanas e 2 dias -> dia zero 21/06/2026
  const u = P.datar({ hoje: '2026-12-12', usgData: '2026-09-01', usgIg: '10+2' });
  assert.equal(u.base, 'usg'); assert.equal(u.igDias, 174); assert.equal(P.dataBR(u.dpp), '28/03/2027');
  const dois = P.datar({ hoje: '2026-12-12', dum: '2026-06-20', usgData: '2026-09-01', usgIg: '10+2' });
  assert.equal(dois.base, 'dum'); assert.equal(dois.diferenca, 1);
  assert.equal(P.datar({ hoje: '2026-12-12', dum: '2026-06-20', usgData: '2026-09-01', usgIg: '10+2', base: 'usg' }).igDias, 174);
});

test('Datas inválidas, futuras ou em branco não geram erro', () => {
  assert.equal(P.datar({}).igDias, null);
  assert.equal(P.datar({ hoje: '2026-12-12', dum: '2026-02-30' }).igDias, null);
  assert.equal(P.datar({ hoje: '2026-01-01', dum: '2026-06-20' }).igDias, null);
  assert.equal(P.datar({ hoje: '2026-12-12', dum: '2025-06-20' }).igDias, null);
  assert.equal(P.igTexto(null), '—'); assert.equal(P.dataBR(null), '—');
  assert.equal(P.peso({ altura: 'abc', pesoPre: '' }).imc, null);
  assert.equal(P.pressao('', ''), null); assert.equal(P.totg('', '', ''), null);
});

test('Retorno conforme a idade gestacional', () => {
  assert.match(P.retorno(27 * 7 + 6), /mensal/); assert.match(P.retorno(28 * 7), /quinzenal/);
  assert.match(P.retorno(35 * 7 + 6), /quinzenal/); assert.match(P.retorno(36 * 7), /semanal/);
});

test('Ganho de peso pela tabela do protocolo', () => {
  const nome = (alt, kg) => P.peso({ altura: alt, pesoPre: kg }).faixa.nome;
  assert.match(nome('160', '45'), /Baixo peso/); assert.match(nome('160', '60'), /Adequado/);
  assert.match(nome('160', '70'), /Sobrepeso/); assert.match(nome('160', '80'), /Obesidade/);
  const p = P.peso({ altura: '160', pesoPre: '60', peso: '66', igDias: 175 });
  assert.equal(P.fmt(p.imc, 1), '23,4'); assert.equal(p.ganho, 6);
  assert.deepEqual(Array.from(p.faixa.total), [11.5, 16]);
  // 25 semanas: 11 semanas após a 14ª -> 1,0 + 0,35 x 11 = 4,85 e 3,0 + 0,50 x 11 = 8,5
  assert.equal(P.fmt(p.esperado[0], 2), '4,85'); assert.equal(P.fmt(p.esperado[1], 1), '8,5');
  assert.deepEqual(Array.from(P.GANHO[3].total), [5, 9]); assert.deepEqual(Array.from(P.GANHO[3].ate14), [0.2, 2]);
});

test('Critérios de hipertensão', () => {
  assert.equal(P.pressao('120', '70').nivel, 0); assert.equal(P.pressao('135', '70').nivel, 0.5);
  assert.equal(P.pressao('120', '85').nivel, 0.5); assert.equal(P.pressao('140', '70').nivel, 1);
  assert.equal(P.pressao('120', '100').nivel, 2); assert.equal(P.pressao('159', '109').nivel, 2);
  assert.equal(P.pressao('160', '70').nivel, 3); assert.equal(P.pressao('', '110').nivel, 3);
});

test('Rastreamento de diabetes, hemoglobina e TSH', () => {
  assert.equal(P.glicemiaJejum('91').nivel, 0); assert.equal(P.glicemiaJejum('92').nivel, 1);
  assert.equal(P.glicemiaJejum('125').nivel, 1); assert.equal(P.glicemiaJejum('126').nivel, 2);
  assert.match(P.glicemiaJejum('85', 30 * 7).texto, /imediato/);
  assert.equal(P.totg('90', '170', '150').nivel, 0); assert.match(P.totg('90', '170', '150').texto, /Três valores normais/);
  assert.equal(P.totg('92', '170', '150').nivel, 1); assert.equal(P.totg('90', '180', '150').nivel, 1);
  assert.equal(P.totg('90', '170', '153').nivel, 1); assert.equal(P.totg('90', '170', '200').nivel, 2);
  assert.equal(P.totg('126', '', '').nivel, 2); assert.match(P.totg('90', '', '').texto, /faltam dosagens/);
  assert.equal(P.hemoglobina('10,9').nivel, 1); assert.equal(P.hemoglobina('11').nivel, 0);
  assert.equal(P.tsh('2,0', 1).nivel, 0); assert.equal(P.tsh('2,8', 1).nivel, 1);
  assert.equal(P.tsh('2,8', 2).nivel, 0); assert.equal(P.tsh('10,5', 2).nivel, 2);
});

test('Indicação de AAS e janela de início', () => {
  assert.equal(P.aas(0, 0).indicado, false); assert.equal(P.aas(0, 1).indicado, false);
  assert.equal(P.aas(1, 0).indicado, true); assert.equal(P.aas(0, 2).indicado, true);
  assert.match(P.aas(1, 0, 13 * 7).janela, /preferencial/); assert.match(P.aas(1, 0, 18 * 7).janela, /até a 20ª/);
  assert.match(P.aas(1, 0, 25 * 7).janela, /passou da 20ª/); assert.match(P.aas(1, 0, 10 * 7).janela, /aguardar/);
  assert.equal(P.AAS_ALTO.length, 8); assert.equal(P.AAS_MOD.length, 5);
});

test('Marcos com datas', () => {
  const d = P.datar({ hoje: '2026-12-12', dum: '2026-06-20' }), m = P.marcos(d);
  assert.equal(m.length, 15);
  const totg = m.find(x => /TOTG/.test(x.texto));
  assert.equal(P.dataBR(totg.inicio), '05/12/2026'); assert.equal(P.dataBR(totg.fim), '02/01/2027'); assert.equal(totg.estado, 'agora');
  assert.equal(m.find(x => /estreptococo/.test(x.texto)).estado, ''); assert.equal(m[2].estado, 'passou');
  assert.equal(P.marcos(P.datar({}))[0].inicio, null);
});

test('Idade gestacional no formato semanas+dias', () => {
  assert.equal(P.igLer('8+3'), 59); assert.equal(P.igLer(' 8 + 3 '), 59); assert.equal(P.igLer('8s3d'), 59);
  assert.equal(P.igLer('8 3'), 59); assert.equal(P.igLer('8'), 56); assert.equal(P.igLer('12+0'), 84);
  assert.equal(P.igLer('8+7'), null); assert.equal(P.igLer('43+0'), null); assert.equal(P.igLer('abc'), null); assert.equal(P.igLer(''), null);
  assert.equal(P.igCurta(59), '8+3'); assert.equal(P.igCurta(175), '25+0'); assert.equal(P.igCurta(null), '—');
  const d = P.datar({ hoje: '2026-12-12', usgData: '2026-09-01', usgIg: '8+7' });
  assert.equal(d.igDias, null); assert.equal(d.alertas.length, 1);
});

test('texto para o prontuário e campos enviados à evolução clínica', () => {
  const x = { hoje: '2026-12-12', dum: '2026-06-20', usgData: '2026-11-24', usgIg: '21+2', base: 'usg', altura: '162', pesoPre: '60', peso: '66', pas: '120', pad: '80', gj: '85', aasAlto: 1, aasMod: 0 };
  const t = P.texto(x).split('\n');
  assert.equal(t[0], 'PRÉ-NATAL – DATAÇÃO E ACOMPANHAMENTO');
  assert.equal(t[1], 'IG: 23+6 (USG) | DPP: 04/04/2027 | 2º TRIMESTRE');
  assert.equal(t[2], 'DUM: 20/06/2026 | USG 24/11/2026: IG 21+2');
  assert.ok(t[3].startsWith('IMC PRÉ-GESTACIONAL: 22,9 KG/M²') && t[3].includes('GANHO ATÉ HOJE: +6,0 KG'));
  assert.ok(t.some(l => l.startsWith('PA: 120/80 MMHG')) && t.some(l => l.startsWith('AAS: INDICADO')));
  const c = P.campos(x);
  assert.deepEqual([c.ig, c.metodo, c.dpp, c.dum, c.usg, c.ganho], ['23+6', 'USG', '04/04/2027', '20/06/2026', '24/11/2026 - IG 21+2s', 6]);
  assert.ok(Math.abs(c.imc - 60 / (1.62 * 1.62)) < 1e-9);
  assert.equal(P.texto({ hoje: '2026-12-12' }), '');
  assert.ok(!P.texto({ hoje: '2026-12-12', dum: '2026-06-20', pas: 'abc' }).includes('NaN'));
});

test('texto do prontuário: só dado preenchido, sem frase de instrução', () => {
  const t = P.texto({ dum: '2026-01-01', hoje: '2026-04-01', pas: '120', pad: '', tsh: '2', t0: '90', t1: '', t2: '' });
  assert.ok(!/—|faltam dosagens|Informe a datação/i.test(t), t);
  assert.ok(/PAS: 120 MMHG/.test(t), t);
});
