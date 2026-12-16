// Testes do motor da evolução de saúde metabólica (cálculos e montagem do texto). Dados fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'evolucao-metabolica', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const M = ctx.module.exports;
const perto = (a, b, tol = 0.05) => assert.ok(Math.abs(a - b) <= tol, `${a} ≠ ${b}`);

test('texto em branco: nada é escrito, nem com a data sozinha', () => {
  assert.equal(M.texto({}), '');
  assert.equal(M.texto({ data: '16/12/2026' }), '');
  assert.equal(M.textoRetorno({ data: '16/12/2026' }), '');
});

test('IMC e classificação', () => {
  perto(M.imc('88', '165'), 32.32);
  assert.equal(M.imc('', '165'), null);
  assert.equal(M.imc('abc', '165'), null);
  assert.equal(M.classeImc(18.4), 'BAIXO PESO');
  assert.equal(M.classeImc(24.9), 'EUTROFIA');
  assert.equal(M.classeImc(29.9), 'SOBREPESO');
  assert.equal(M.classeImc(32.3), 'OBESIDADE GRAU I');
  assert.equal(M.classeImc(35), 'OBESIDADE GRAU II');
  assert.equal(M.classeImc(40), 'OBESIDADE GRAU III');
});

test('IMC > 30: peso ajustado = referência + 0,25 × (atual − referência); BMR da bioimpedância; déficit de 15%', () => {
  const r = M.necessidades({ peso: '88', altura: '165', idade: 38, sexo: 'f', bmr: '1520', fator: '1,6' });
  perto(r.ref, 68.06); perto(r.ajustado, 73.05); assert.equal(r.usadoQual, 'ajustado');
  assert.equal(r.tmb, 1520); assert.equal(r.tmbFonte, 'BMR da bioimpedância');
  perto(r.get, 2432); assert.equal(r.deficit, 365); assert.equal(r.vet, 2067);
  assert.equal(r.prot, 131); assert.equal(r.lip, 57); assert.equal(r.carb, 258);
  perto(r.agua, 2556.6, 0.5);
  assert.ok(Math.abs(r.fecha - r.vet) <= 5, 'macros fecham com a meta');
});

test('fator de ajuste 0,33 só quando pedido', () => {
  const r = M.necessidades({ peso: '88', altura: '165', idade: 38, sexo: 'f', fator: '1,6', fatorAjuste: '0,33' });
  perto(r.ajustado, 68.06 + 0.33 * (88 - 68.06));
});

test('IMC até 30: usa o peso de referência; abaixo dele, usa o peso atual', () => {
  const a = M.necessidades({ peso: '78', altura: '165', idade: 38, sexo: 'f', fator: '1,6' });
  assert.equal(a.usadoQual, 'referência'); perto(a.usado, 68.06); assert.equal(a.ajustado, null);
  const b = M.necessidades({ peso: '60', altura: '165', idade: 38, sexo: 'f', fator: '1,6' });
  assert.equal(b.usadoQual, 'atual'); assert.equal(b.usado, 60);
});

test('TMB: calorimetria > BMR > Mifflin-St Jeor com o peso utilizado', () => {
  const base = { peso: '78', altura: '165', idade: 38, fator: '1,6' };
  const f = M.necessidades({ ...base, sexo: 'f' }), m = M.necessidades({ ...base, sexo: 'm' });
  perto(f.tmb, 10 * f.usado + 6.25 * 165 - 5 * 38 - 161); perto(m.tmb, 10 * m.usado + 6.25 * 165 - 5 * 38 + 5);
  assert.equal(f.tmbFonte, 'Mifflin-St Jeor');
  assert.equal(M.necessidades({ ...base, sexo: 'f', bmr: '1400', calorimetria: '1500' }).tmbFonte, 'calorimetria indireta');
  assert.equal(M.necessidades({ ...base }).tmb, null);
});

test('déficit em kcal que deixaria a meta abaixo da TMB vira 15% do GET', () => {
  const r = M.necessidades({ peso: '78', altura: '165', idade: 38, sexo: 'f', bmr: '1500', fator: '1,2', deficit: '500' });
  assert.equal(r.deficitRotulo, '15% do GET'); assert.equal(r.vet, 1530);
  const s = M.necessidades({ peso: '78', altura: '165', idade: 38, sexo: 'f', bmr: '1500', fator: '1,8', deficit: '500' });
  assert.equal(s.vet, 2200); assert.ok(s.vet >= s.tmb);
});

test('hipertrofia: IMC-alvo padrão 20 e sem déficit', () => {
  const r = M.necessidades({ peso: '55', altura: '170', idade: 30, sexo: 'm', bmr: '1600', fator: '1,8', objetivo: 'hipertrofia' });
  assert.equal(r.alvo, 20); perto(r.ref, 57.8); assert.equal(r.usado, 55); assert.equal(r.vet, 2880); assert.equal(r.deficit, 0);
});

test('sem fator de atividade não calcula GET; sem peso/altura não calcula nada', () => {
  const r = M.necessidades({ peso: '88', altura: '165', idade: 38, sexo: 'f' });
  assert.equal(r.get, null); assert.equal(r.vet, null); assert.ok(r.notas.length > 0);
  assert.equal(M.necessidades({ peso: '88' }).imc, null);
});

test('exames: uma linha por segmento, exames separados por |||', () => {
  assert.equal(M.exameLinha('glicemia 98 mg/dL; HbA1c 5,6%\ninsulina 12 uUI/mL'), 'GLICEMIA 98 MG/DL ||| HBA1C 5,6% ||| INSULINA 12 UUI/ML');
  const t = M.texto({ exames: { glicemico: { data: '01/12/2026', t: 'glicemia 98 mg/dL; HbA1c 5,6%' } } });
  assert.equal(t, 'EXAMES COMPLEMENTARES\nPERFIL GLICÊMICO (01/12/2026): GLICEMIA 98 MG/DL ||| HBA1C 5,6%');
});

test('pontos para consideração: MEN 2, lote/validade, 15 linhas, máximo de 5', () => {
  const p = M.pontos({ condutas: 'prescrevo tirzepatida 2,5 mg sc 1x/semana por 4 semanas\nrealizo metilcobalamina 2.500 mcg/1 ml im' });
  assert.equal(p.length, 2); assert.match(p[0], /MEN 2/); assert.match(p[1], /LOTE OU VALIDADE/);
  assert.equal(M.pontos({ men2: true, condutas: 'prescrevo tirzepatida 2,5 mg\nrealizo metilcobalamina im (lote ab12, validade 01/01/2028)' }).length, 0);
  assert.match(M.pontos({ condutas: Array(16).fill('oriento x').join('\n') })[0], /15 LINHAS/);
  assert.equal(M.pontos({ pontos: 'a\nb\nc\nd\ne\nf' }).length, 5);
});

test('consulta: ordem das seções, caixa alta, seção vazia omitida e nenhum marcador de dado ausente', () => {
  const t = M.texto({ nome: 'Fulana de Teste', nasc: '10/05/1988', data: '16/12/2026', sexo: 'f', altura: '165', peso: '88', queixa: 'deseja perder peso',
    comp: { bmr: '1520', pgordura: '38,2' }, nec: { fator: '1,6' }, necOn: true, condutas: 'oriento alimentação conforme metas' });
  assert.ok(t.startsWith('NOME: FULANA DE TESTE\nDATA DE NASCIMENTO: 10/05/1988\nIDADE: 38 ANOS\nSEXO: FEMININO\nALTURA: 1,65 M\nDATA DA CONSULTA: 16/12/2026\n\nQUEIXA PRINCIPAL\nDESEJA PERDER PESO'));
  const ordem = ['QUEIXA PRINCIPAL', 'CÁLCULO DO IMC', 'COMPOSIÇÃO CORPORAL', 'NECESSIDADES NUTRICIONAIS', 'CONDUTAS'].map(x => t.indexOf('\n' + x + '\n'));
  assert.ok(ordem.every((v, i) => v > 0 && (i === 0 || v > ordem[i - 1])));
  assert.equal(t, t.toUpperCase());
  assert.ok(!/NÃO INFORMADO|DADO A CONFIRMAR|NaN|undefined|—|NUTRÓLOG|NUTROLOGISTA/i.test(t));
  assert.ok(!t.includes('HÁBITOS') && !t.includes('ANAMNESE') && !t.includes('PONTOS PARA'));
  assert.ok(!/\n\n\n/.test(t));
  assert.ok(t.includes('PESO AJUSTADO: 73,0 KG\nPESO UTILIZADO: 73,0 KG\nTMB: 1.520 KCAL/DIA\nFATOR DE ATIVIDADE: 1,6\nGET: 2.432 KCAL/DIA\nDÉFICIT: 365 KCAL/DIA\nMETA CALÓRICA: 2.067 KCAL/DIA\nMETA PROTEICA: 131 G/DIA\nMETA DE CARBOIDRATOS: 258 G/DIA\nMETA DE LIPÍDIOS: 57 G/DIA\nMETA HÍDRICA: 2.557 ML/DIA'));
});

test('necessidades só entram no texto quando marcadas; peso ajustado só com IMC > 30', () => {
  const base = { sexo: 'f', nasc: '10/05/1988', data: '16/12/2026', altura: '165', peso: '78', nec: { fator: '1,6' } };
  assert.ok(!M.texto({ ...base, necOn: false }).includes('NECESSIDADES NUTRICIONAIS'));
  const t = M.texto({ ...base, necOn: true });
  assert.ok(t.includes('NECESSIDADES NUTRICIONAIS') && !t.includes('PESO AJUSTADO'));
  assert.ok(t.includes('GET: 2.177 KCAL/DIA\nDÉFICIT: 327 KCAL/DIA\nMETA CALÓRICA: 1.850 KCAL/DIA'), 'GET − déficit = meta');
});

test('retorno: comparação com a anterior e diferenças corretas', () => {
  const c = M.comparar({ peso: '84,5', pgordura: '36', mme: '28,1', visceral: '9' }, { peso: '88', pgordura: '38,2', mme: '28,4', visceral: '9' });
  assert.deepEqual(Array.from(c, x => x.t), ['PESO: 88,0 → 84,5 (−3,5 KG)', '% GORDURA: 38,2 → 36,0% (−2,2 P.P.)', 'MASSA MUSCULAR ESQUELÉTICA: 28,4 → 28,1 (−0,3 KG)', 'GORDURA VISCERAL: 9 → 9 (SEM VARIAÇÃO)']);
  const t = M.textoRetorno({ data: '16/12/2026', evolucao: 'boa adesão', topicos: ['refere menos fome'], bio: { data: '16/12/2026', peso: '84,5' }, ant: { data: '16/11/2026', peso: '88' }, condutas: 'mantenho tirzepatida 5 mg sc 1x/semana' });
  assert.equal(t, 'RETORNO – 16/12/2026\n\nEVOLUÇÃO COMPARATIVA\nBOA ADESÃO. REFERE MENOS FOME.\n\nBIOIMPEDÂNCIA – 16/12/2026\nPESO: 84,5 KG\n\nCOMPARAÇÃO COM A ANTERIOR (16/11/2026)\nPESO: 88,0 → 84,5 (+0)'.replace('(+0)', '(−3,5 KG)') + '\n\nCONDUTA\nMANTENHO TIRZEPATIDA 5 MG SC 1X/SEMANA');
});
