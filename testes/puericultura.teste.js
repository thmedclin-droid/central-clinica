// Testes de cálculo da puericultura (dados fictícios).
// Lê os blocos "dados" e "motor" de dentro do index.html, sem duplicar parâmetros nem fórmulas.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'puericultura', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="dados">([\s\S]*?)<\/script>/.exec(html)[1] + '\n' + /<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const P = ctx.module.exports;
const ref = JSON.parse(fs.readFileSync(path.join(__dirname, 'dados', 'oms-crescimento-referencia.json'), 'utf8'));

test('0 a 5 anos: as colunas de −4 a +4 DP das tabelas expandidas da OMS dão o escore z correspondente', () => {
  assert.equal(ref.tabelas.length, 144);
  for (const t of ref.tabelas) t.sd.forEach((v, k) => {
    const r = t.ind === 'pe' ? P.zPE(t.sexo, t.tab, t.cm, v) : P.zDia(t.ind, t.sexo, t.dia, v);
    assert.ok(Math.abs(r.z - (k - 4)) <= 0.01, JSON.stringify([t.ind, t.sexo, t.dia ?? t.cm, k - 4, r.z]));
  });
});
test('5 a 10 anos: reproduz os casos de teste do pacote anthroplus da OMS', () => {
  let n = 0;
  for (const t of ref.anthroplus) for (const [ind, y, esp] of [['ei', t.altura, t.zei], ['pi', t.peso, t.zpi], ['imc', t.peso / Math.pow(t.altura / 100, 2), t.zimc]]) {
    if (esp === null) continue; n++;
    assert.ok(Math.abs(P.zMes(ind, t.sexo, t.meses, y).z - esp) <= 0.0051, JSON.stringify([ind, t, esp]));
  }
  assert.ok(n > 700);
});
test('idade pelo calendário e em dias', () => {
  const i = P.idade('2025-06-12', '2026-12-12'); assert.equal(i.anos, 1); assert.equal(i.meses, 6); assert.equal(i.d, 0); assert.equal(i.dias, 548); assert.equal(i.mesesTot, 18);
  assert.equal(P.idadeTexto(i), '1 ano e 6 meses'); assert.equal(P.idadeTexto(P.idade('2026-11-30', '2026-12-12')), '12 dias');
  assert.equal(P.idadeTexto(P.idade('2026-01-31', '2026-03-01')), '1 mês e 1 dia'); assert.equal(P.idadeTexto(P.idade('2026-12-12', '2026-12-12')), '0 dias');
  assert.equal(P.idade('2026-12-12', '2026-12-11'), null); assert.equal(P.idade('', '2026-12-12'), null); assert.equal(P.idade('2026-02-30', '2026-12-12'), null);
});
test('classificação do estado nutricional (SBP, Tabela 1)', () => {
  const c = P.classificar;
  assert.equal(c('pi', -3.01), 'Muito baixo peso para a idade'); assert.equal(c('pi', -3), 'Baixo peso para a idade'); assert.equal(c('pi', -2), 'Peso adequado para a idade'); assert.equal(c('pi', 2), 'Peso adequado para a idade'); assert.equal(c('pi', 2.01), 'Peso elevado para a idade');
  assert.equal(c('ei', -3.01), 'Muito baixa estatura para a idade'); assert.equal(c('ei', -2.01), 'Baixa estatura para a idade'); assert.equal(c('ei', -2), 'Estatura adequada para a idade');
  for (const ind of ['pe', 'imc']) { assert.equal(c(ind, -3.01), 'Magreza acentuada'); assert.equal(c(ind, -2.01), 'Magreza'); assert.equal(c(ind, 1), 'Eutrofia'); assert.equal(c(ind, 1.01), 'Risco de sobrepeso'); assert.equal(c(ind, 2.01), 'Sobrepeso'); assert.equal(c(ind, 3.01), 'Obesidade'); }
  assert.equal(c('imc', 1.01, true), 'Sobrepeso'); assert.equal(c('imc', 2.01, true), 'Obesidade'); assert.equal(c('imc', 3.01, true), 'Obesidade grave');
  assert.equal(c('pc', 0), null); assert.equal(c('pi', null), null);
});
test('crescimento: índices por faixa etária e limites', () => {
  const a = P.crescimento({ nasc: '2025-06-12', hoje: '2026-12-12', sexo: 'm', peso: '11,2', est: '82', pc: '47,5' });
  assert.deepEqual(Array.from(a.linhas).map(x => x.ind), ['pi', 'ei', 'imc', 'pe', 'pc']); assert.equal(a.faixa, '0a5');
  assert.deepEqual(Array.from(a.linhas).map(x => x.z), [0.21, -0.1, 0.4, 0.4, 0.1]); assert.equal(a.linhas[4].classe, null);
  const b = P.crescimento({ nasc: '2019-12-12', hoje: '2026-12-12', sexo: 'f', peso: '23', est: '121', pc: '51' });
  assert.deepEqual(Array.from(b.linhas).map(x => x.ind), ['pi', 'ei', 'imc']); assert.equal(b.faixa, '5a10'); assert.ok(b.alertas.some(x => x.includes('Perímetro cefálico')));
  const c = P.crescimento({ nasc: '2016-12-12', hoje: '2026-12-12', sexo: 'f', peso: '30', est: '138' }); assert.equal(c.faixa, 'fora'); assert.equal(c.linhas.length, 0);
  const d = P.crescimento({ nasc: '2026-06-12', hoje: '2026-12-12', sexo: 'f', peso: '7', est: '40' }); assert.equal(d.linhas[3].z, null); assert.ok(d.linhas[3].obs.includes('45 a 110'));
  const e = P.crescimento({ nasc: '2026-06-12', hoje: '2026-12-12', sexo: 'f', peso: '70', est: '66' }); assert.ok(e.alertas.some(x => x.includes('valor extremo')));
});
test('campos em branco ou inválidos não calculam nem geram NaN', () => {
  const v = P.crescimento({}); assert.equal(v.idade, null); assert.equal(v.linhas.length, 0);
  const s = P.crescimento({ nasc: '2025-06-12', hoje: '2026-12-12', sexo: 'm', peso: 'abc', est: '' });
  assert.ok(s.linhas.every(x => x.z === null)); assert.ok(!P.texto({ nasc: '2025-06-12', hoje: '2026-12-12', peso: 'abc' }, s, null, null).includes('NaN'));
  assert.equal(P.num('11,2'), 11.2); assert.equal(P.num('11.2'), 11.2); assert.equal(P.crescimento({ nasc: '2026-12-12', hoje: '2026-12-01' }).alertas.length, 1);
});
test('calendário vacinal: agenda oportuna da Instrução Normativa de 2026', () => {
  assert.deepEqual(Array.from(P.VACINAS).map(g => g.m), [0, 2, 3, 4, 5, 6, 7, 9, 12, 15, 48, 108]);
  const t = Object.fromEntries(Array.from(P.VACINAS).map(g => [g.m, Array.from(g.v).join(' | ')]));
  assert.ok(t[0].includes('BCG') && t[0].includes('Hepatite B')); assert.ok(t[2].includes('Penta') && t[2].includes('VIP') && t[2].includes('Rotavírus') && t[2].includes('20-valente'));
  assert.ok(t[3].includes('Meningocócica C') && t[5].includes('Meningocócica C')); assert.ok(t[9].includes('Febre amarela') && t[9].includes('Covid-19 (3ª dose)'));
  assert.ok(t[12].includes('ACWY') && t[12].includes('Tríplice viral (1ª dose)')); assert.ok(t[15].includes('Hepatite A') && t[15].includes('Varicela (1ª dose)') && t[15].includes('DTP (1º reforço)'));
  assert.ok(t[48].includes('Varicela (2ª dose)') && t[48].includes('Febre amarela (reforço)')); assert.ok(t[108].includes('HPV4'));
  const s = Array.from(P.vacinas(P.idade('2026-06-12', '2026-12-12'))).map(g => g.situacao);
  assert.deepEqual(s, ['alcancada', 'alcancada', 'alcancada', 'alcancada', 'alcancada', 'alcancada', 'proxima', 'futura', 'futura', 'futura', 'futura', 'futura']);
  assert.ok(Array.from(P.vacinas(null)).every(g => g.situacao === null));
});
test('marcos do desenvolvimento: roteiro do médico ajustado à SBP, pela idade mais recente alcançada', () => {
  assert.deepEqual(Array.from(P.MARCOS).map(g => g.m), [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 15, 18, 24, 30, 36, 48, 60, 72, 84]);
  assert.deepEqual(Array.from(P.MARCOS).filter(g => g.sbp).map(g => g.m), [2, 4, 6, 9, 12, 15, 18, 24, 30, 36, 48, 60]);
  assert.ok(Array.from(P.MARCOS).every(g => g.itens.length >= 5));
  const m = (n, h) => P.marcos(P.idade(n, h));
  assert.equal(m('2026-12-01', '2026-12-12'), null); assert.equal(m('2026-11-12', '2026-12-12').m, 1); assert.equal(m('2026-10-12', '2026-12-12').m, 2); assert.equal(m('2025-06-12', '2026-12-12').m, 18);
  assert.equal(m('2025-10-12', '2026-12-12').m, 12); // 14 meses: lista dos 12
  assert.equal(m('2019-12-12', '2026-12-12').m, 84); assert.equal(m('2016-12-12', '2026-12-12'), null);
  // ajustes à cartilha: andar sozinho só aos 15 meses; rabiscar aos 18; pular com os dois pés aos 2 anos e 6 meses; pular em um pé aos 5 anos
  const tem = (mes, txt) => Array.from(P.MARCOS).find(g => g.m === mes).itens.includes(txt);
  assert.ok(tem(15, 'Dá alguns passos sozinho') && !tem(12, 'Pode dar os primeiros passos') && tem(18, 'Rabisca') && !tem(15, 'Rabisca') && tem(30, 'Pula com os dois pés') && !tem(24, 'Pula com os dois pés') && tem(60, 'Pula em um pé') && !tem(48, 'Pula em um pé'));
});
test('sinais de alerta por idade e classificação automática do desenvolvimento', () => {
  const sn = meses => Array.from(P.sinais({ mesesTot: meses })).map(x => x.t);
  assert.deepEqual(sn(1), ['Perda de habilidade já adquirida']); assert.ok(sn(9).includes('Não senta sem apoio aos 9 meses') && !sn(9).includes('Não anda até 18 meses')); assert.equal(sn(24).length, 10);
  assert.equal(P.classificarDnpm([true, true], []), 'ADEQUADO PARA A IDADE'); assert.equal(P.classificarDnpm([true, false], []), 'ALERTA PARA O DESENVOLVIMENTO');
  assert.equal(P.classificarDnpm([true, true], [true]), 'PROVÁVEL ATRASO'); assert.equal(P.classificarDnpm([false, false], []), null); assert.equal(P.classificarDnpm(null, null), null);
});
test('texto para o prontuário: maiúsculas, só dados informados, sem conduta', () => {
  const e = { nasc: '2025-06-12', hoje: '2026-12-12', sexo: 'm', peso: '11,2', est: '82', pc: '47,5', vac: 'dia' }, r = P.crescimento(e), mk = P.marcos(r.idade);
  const t = P.texto(e, r, mk, mk.itens.map((x, k) => k !== 3));
  assert.equal(t, t.toUpperCase()); assert.ok(t.startsWith('PUERICULTURA\nDATA DA CONSULTA: 12/12/2026 | NASCIMENTO: 12/06/2025\nIDADE: 1 ANO E 6 MESES | SEXO: MASCULINO'));
  assert.ok(t.includes('PESO: 11,20 KG | COMPRIMENTO: 82,0 CM | IMC: 16,7 KG/M² | PC: 47,5 CM')); assert.ok(t.includes('- PESO PARA A IDADE: +0,21 (PESO ADEQUADO PARA A IDADE)'));
  assert.ok(t.includes('CADERNETA VACINAL: EM DIA PARA A IDADE (PNI 2026)')); assert.ok(t.includes('MARCOS DE DESENVOLVIMENTO (18 MESES): ANDA BEM, SEM APOIO; SOBE E DESCE DE SOFÁ OU CADEIRA SEM AJUDA; EMPILHA TRÊS A QUATRO CUBOS; RABISCA;') && t.includes('\nMARCOS AUSENTES: TENTA USAR COLHER.'));
  assert.ok(P.texto({ ...e, sinais: ['Não anda até 18 meses'], dnpm: 'PROVÁVEL ATRASO' }, r, mk, mk.itens.map(() => true)).endsWith('SINAIS DE ALERTA: NÃO ANDA ATÉ 18 MESES.\nDESENVOLVIMENTO NEUROPSICOMOTOR: PROVÁVEL ATRASO'));
  const s = P.texto({ ...e, vac: null }, r, mk, mk.itens.map(() => false)); assert.ok(!s.includes('MARCOS') && !s.includes('CADERNETA'));
});

test('vacinas pendentes e classificação do desenvolvimento no texto', () => {
  const e = { nasc: '2026-06-15', hoje: '2026-12-15', sexo: 'f', vac: 'atraso', pend: { '4:0': true, '6:1': true, '9:0': true }, dnpm: 'Adequado para a idade' };
  const r = P.crescimento(e), t = P.texto(e, r, null, null);
  assert.ok(t.includes('CADERNETA VACINAL: EM ATRASO (PNI 2026)\nVACINAS PENDENTES PARA A IDADE: 4 MESES: PENTA (2ª DOSE) | 6 MESES: VIP (3ª DOSE)\n'));
  assert.ok(!t.includes('FEBRE AMARELA')); // 9 meses ainda não alcançados
  assert.ok(t.endsWith('DESENVOLVIMENTO NEUROPSICOMOTOR: ADEQUADO PARA A IDADE'));
  assert.equal(P.vacCurta('Hepatite B (1 dose; somente até 1 mês de vida)'), 'Hepatite B (1 dose)');
  assert.ok(!P.texto({ ...e, vac: 'dia', dnpm: null }, r, null, null).includes('PENDENTES'));
});
