// Testes do motor da evolução clínica (montagem do texto do prontuário). Dados fictícios.
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const html = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'evolucao-clinica', 'index.html'), 'utf8');
const ctx = { module: { exports: {} } };
vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(html)[1], ctx);
const E = ctx.module.exports;

test('cabeçalho: tipo de atendimento e META 01 sempre; nada além disso em branco', () => {
  assert.equal(E.montar({}), '#CONSULTA MÉDICA#\nREALIZO META 01');
  assert.equal(E.montar({ tipo: 'demanda' }), '#DEMANDA LIVRE#\nREALIZO META 01');
  assert.ok(!E.montar({ go: {}, hab: { tab: {} }, meds: [{ nome: '', dose: '', freq: '' }], exame: [] }).includes(':'));
});

test('carga tabágica: (cigarros/dia ÷ 20) × anos', () => {
  assert.equal(E.cargaTabagica('20', '15'), 15);
  assert.equal(E.cargaTabagica('10', '15'), 7.5);
  assert.equal(E.cargaTabagica('30', '10,5'), 15.75);
  assert.equal(E.cargaTabagica('', '15'), null);
  assert.equal(E.cargaTabagica('abc', '15'), null);
});

test('tabagismo: nega, tabagista e ex-tabagista', () => {
  assert.equal(E.tabagismo({ status: 'nunca' }), 'NEGA.');
  assert.equal(E.tabagismo({ status: 'atual', cig: '20', anos: '15' }), 'TABAGISTA, 20 CIGARROS/DIA HÁ 15 ANOS, CARGA TABÁGICA DE 15 MAÇOS-ANO.');
  assert.equal(E.tabagismo({ status: 'ex', cig: '10', anos: '15', parou: '4 anos' }), 'EX-TABAGISTA, 10 CIGARROS/DIA POR 15 ANOS, CARGA TABÁGICA DE 7,5 MAÇOS-ANO, CESSOU HÁ 4 ANOS.');
  assert.equal(E.tabagismo({ status: 'atual' }), 'TABAGISTA.');
  assert.equal(E.tabagismo({}), '');
});

test('concordância por sexo nos textos-padrão', () => {
  const ad = E.MODELOS.adulto.exame[0].t, pu = E.MODELOS.puericultura.exame[0].t;
  assert.equal(E.flex(ad, null), 'BEG, LOTE, CORADA, HIDRATADA, EUPNEICA, AFEBRIL, GLASGOW 15.');
  assert.equal(E.flex(ad, 'm'), 'BEG, LOTE, CORADO, HIDRATADO, EUPNEICO, AFEBRIL, GLASGOW 15.');
  assert.equal(E.flex(pu, null), 'BEG, CORADO, HIDRATADO, ATIVO, RESPONSIVO E EUPNEICO.');
  assert.equal(E.flex(pu, 'f'), 'BEG, CORADA, HIDRATADA, ATIVA, RESPONSIVA E EUPNEICA.');
  assert.ok(E.montar({ sexo: 'f', hab: { sedentario: true } }).includes('HÁBITOS: SEDENTÁRIA.'));
  assert.ok(E.montar({ sexo: 'm', hab: { sedentario: true } }).includes('HÁBITOS: SEDENTÁRIO.'));
});

test('modelos: quantidade de linhas dos textos fornecidos', () => {
  const M = E.MODELOS;
  assert.equal(M.adulto.exame.length, 6);
  assert.deepEqual([M.puericultura.historia.length, M.puericultura.exame.length, M.puericultura.conduta.length, M.puericultura.grupos.length], [4, 10, 7, 5]);
  assert.deepEqual([M.puerperio.exame.length, M.puerperio.conduta.length], [7, 10]);
  assert.equal(M.mental.exame.length, 13);
  assert.deepEqual([M.prenatal.historia.length, M.prenatal.exame.length], [16, 6]);
  assert.deepEqual(Array.from(E.COMORBIDADES), ['HAS', 'DM2', 'DM2 INSULINO-DEPENDENTE', 'HIPOTIREOIDISMO', 'DISLIPIDEMIA', 'OBESIDADE', 'DPOC', 'DEPRESSÃO', 'ANSIEDADE']);
});

test('saúde mental: frases do exame psíquico marcadas formam um parágrafo', () => {
  const ex = E.MODELOS.mental.exame.slice(0, 4).concat(E.MODELOS.mental.exame.slice(9, 10));
  const p = Array.from(E.paragrafos(ex.map(l => ({ t: E.flex(l.t, 'f'), p: l.p }))));
  assert.equal(p.length, 3);
  assert.equal(p[1], 'APRESENTA AUTOCUIDADO PREJUDICADO. HUMOR DEPRIMIDO, CONGRUENTE COM O AFETO. DISCURSO ORGANIZADO, COERENTE E NORMOFLUENTE.');
});

test('evolução completa: ordem das seções e maiúsculas', () => {
  const t = E.montar({
    tipo: 'consulta', sexo: 'f', queixa: 'retorno de rotina', comorb: ['HAS', 'DM2'], comorbOutras: 'asma',
    meds: [{ nome: 'losartana potássica 50 mg comprimido', dose: '1 cp', freq: '12/12 h' }, { nome: '', dose: '', freq: '' }], alergiaNega: true,
    go: { dum: '01/11/2026', menarca: '12', g: '2', p: '2', c: '1', a: '0', queixas: 'nega' },
    hab: { atividade: 'caminhada', intensidade: 'moderada', freq: '3', sono: 'preservado', intestino: 'hábito intestinal regular', tab: { status: 'nunca' }, etilismo: 'social', drogas: 'nega', agua: '2' },
    exame: [E.MODELOS.adulto.exame[0]].map(l => ({ t: E.flex(l.t, 'f') })), exameOutros: 'PA 120x80 mmHg', hd: 'has controlada', condutaLivre: 'mantenho medicações'
  });
  assert.equal(t, [
    '#CONSULTA MÉDICA#', 'REALIZO META 01', '',
    'QUEIXA: RETORNO DE ROTINA', '',
    'ANTECEDENTES PATOLÓGICOS: HAS, DM2, ASMA.', 'MEDICAÇÕES DE USO CONTÍNUO:', 'LOSARTANA POTÁSSICA 50 MG COMPRIMIDO, 1 CP, 12/12 H', 'ALERGIA: NEGA.',
    'ANTECEDENTES GINECO-OBSTÉTRICOS:', 'DUM: 01/11/2026 | MENARCA: 12 ANOS', 'G2 P2 C1 A0', 'QUEIXAS VAGINAIS: NEGA.', '',
    'HÁBITOS: CAMINHADA, INTENSIDADE MODERADA, 3X/SEMANA.', 'SONO: PRESERVADO.', 'INTESTINO: HÁBITO INTESTINAL REGULAR.', 'TABAGISMO: NEGA.', 'ETILISMO: SOCIAL.', 'DROGAS: NEGA.', 'INGESTA HÍDRICA: 2 L/DIA.', '',
    'EXAME FÍSICO:', 'BEG, LOTE, CORADA, HIDRATADA, EUPNEICA, AFEBRIL, GLASGOW 15.', 'PA 120X80 MMHG', '',
    'HIPÓTESES DIAGNÓSTICAS:', 'HAS CONTROLADA', '',
    'CONDUTA:', 'MANTENHO MEDICAÇÕES'
  ].join('\n'));
});

test('sexo masculino: antecedentes gineco-obstétricos não entram', () => {
  assert.ok(!E.montar({ sexo: 'm', go: { dum: '01/11/2026', g: '1' } }).includes('GINECO'));
});

test('puericultura: conduta, retorno e grupo educativo no formato do modelo', () => {
  const M = E.MODELOS.puericultura;
  const t = E.montar({ sexo: 'f', historia: M.historia.slice(0, 1), tituloExame: M.tituloExame, exame: [], tituloConduta: M.tituloConduta, conduta: M.conduta.slice(1, 2), retorno: M.retorno, grupo: M.grupos[0] });
  assert.ok(t.includes('GENITORA COMPARECE COM A CRIANÇA PARA CONSULTA DE PUERICULTURA DE ROTINA. NEGA QUEIXAS NO MOMENTO.'));
  assert.ok(t.endsWith('CONDUTA:\nORIENTADO MANTER VACINAÇÃO CONFORME CALENDÁRIO VIGENTE.\n\nRETORNO:\nCONFORME CRONOGRAMA DE PUERICULTURA DA UNIDADE.\n\nGRUPOS EDUCATIVOS:\n• ATÉ 3 MESES:\nENCAMINHADA PARA GRUPO DE INCENTIVO AO ALEITAMENTO MATERNO E FORTALECIMENTO DO VÍNCULO MÃE-BEBÊ.\nLOCAL: SALA DE REUNIÕES DA UBS SÃO JORGE.\nDATA: 1ª TERÇA-FEIRA DO MÊS.\nHORÁRIO: 10H ÀS 11H.'));
  assert.ok(!t.includes('EXAME FÍSICO'));
});

test('puerpério: títulos próprios', () => {
  const M = E.MODELOS.puerperio;
  const t = E.montar({ sexo: 'f', tituloExame: M.tituloExame, exame: M.exame, tituloConduta: M.tituloConduta, conduta: M.conduta });
  assert.ok(t.includes('EXAME FÍSICO PUERPERAL:\nBEG, LOTE, CORADA') && t.includes('CONDUTA E ORIENTAÇÕES:\nENCAMINHADA AO GRUPO DE PLANEJAMENTO REPRODUTIVO/LARCS.'));
});

test('REMUME: lista de nomes e busca', () => {
  assert.ok(E.REMUME.length >= 300 && E.REMUME.length <= 306);
  assert.ok(E.REMUME.includes('losartana potássica 50 mg comprimido') || E.buscar('losartana').length >= 1);
  assert.ok(E.buscar('metformina').length >= 1 && E.buscar('zzz').length === 0 && E.buscar('').length === 0);
  assert.ok(E.REMUME.every(n => !/^Área|^Necessário/.test(n)));
});

test('valores inválidos não geram NaN', () => {
  const t = E.montar({ hab: { freq: 'abc', agua: 'x', tab: { status: 'atual', cig: 'a', anos: 'b' } } });
  assert.ok(!t.includes('NaN') && t.includes('TABAGISMO: TABAGISTA.') && !t.includes('INGESTA'));
});

test('pré-natal: cabeçalho próprio e dados obrigatórios na ordem do modelo', () => {
  const M = E.MODELOS.prenatal;
  const e = {
    tipo: 'prenatal', sexo: 'f', historia: M.historia.slice(0, 2), comorbNega: true, medsNega: true, go: { g: '4', p: '3', a: '0' },
    pn: { usg: '24/11/2026 - IG 21+2s', ig: '23+4', metodo: 'USG', dum: '20/06/2026', dpp: '27/03/2027', risco: 'ALTO RISCO', riscoObs: 'mau passado obstétrico', vacinas: 'PENDENTES PARA IDADE', vacinasObs: 'hoje irá aplicar hep B + influenza', sifilis: 'NEGA TRATAMENTO', pnar: 'encaminhada', odonto: '27/11/2026', nutri: 'não se aplica', parceiro: 'pendente pré natal do homem' },
    tituloExame: M.tituloExame, exame: M.exame.slice(0, 1)
  };
  assert.equal(E.montar(e), [
    '#CONSULTA PRÉ NATAL#', '#REALIZADO META 01#', '',
    'GESTANTE EM ACOMPANHAMENTO PRÉ-NATAL DE ROTINA. REFERE BOM ESTADO GERAL.', 'DESCONHECE ANTECEDENTES DE TROMBOFILIA.', '',
    '1ª USG: 24/11/2026 - IG 21+2S', 'IG: 23+4 USG', 'DUM: 20/06/2026', 'DPP: 27/03/2027', 'RISCO OBSTÉTRICO: ALTO RISCO (MAU PASSADO OBSTÉTRICO)', 'VACINAS: PENDENTES PARA IDADE (HOJE IRÁ APLICAR HEP B + INFLUENZA)',
    'SÍFILIS: NEGA TRATAMENTO', 'ACOMPANHAMENTO PNAR: ENCAMINHADA', 'ANT. GINECO-OBSTÉTRICOS: G4P3A0', 'ANTECEDENTES PATOLÓGICOS PESSOAIS: NEGA', 'MEDICAÇÕES DE USO CONTÍNUO: NEGA',
    'CONSULTA ODONTOLOGIA: 27/11/2026', 'CONSULTA NUTRICIONISTA: NÃO SE APLICA', 'PARCEIRO: PENDENTE PRÉ NATAL DO HOMEM', '',
    'EXAME FÍSICO:', 'BEG, CONSCIENTE, ORIENTADA, CORADA, HIDRATADA, ACIANÓTICA E AFEBRIL.'
  ].join('\n'));
  assert.equal(Array.from(E.faltamPrenatal(e)).length, 0);
});

test('pré-natal: lista o que ainda falta dos itens obrigatórios', () => {
  const f = Array.from(E.faltamPrenatal({ pn: { ig: '23+4' }, go: {}, meds: [{ nome: '' }], exame: [] }));
  assert.deepEqual(f, ['1ª USG', 'DUM', 'DPP', 'risco obstétrico', 'vacinas', 'sífilis', 'acompanhamento PNAR', 'G P A', 'antecedentes patológicos', 'medicações de uso contínuo', 'consulta odontologia', 'consulta nutricionista', 'parceiro', 'exame físico']);
});

test('resultado de calculadora entra depois do exame e antes das hipóteses', () => {
  const t = E.montar({ exame: [{ t: 'ACV: SEM SOPROS.' }], calculadoras: ['Estratificação de risco\nEscore: 9,5%'], hd: 'has' });
  assert.ok(t.endsWith('EXAME FÍSICO:\nACV: SEM SOPROS.\n\nESTRATIFICAÇÃO DE RISCO\nESCORE: 9,5%\n\nHIPÓTESES DIAGNÓSTICAS:\nHAS'));
});

test('pré-natal: frase de sinais de alerta sem o termo genérico "perdas vaginais"', () => {
  const h = E.MODELOS.prenatal.historia.map(l => typeof l === 'string' ? l : l.t);
  assert.ok(!h.some(t => t.includes('PERDAS VAGINAIS')));
  assert.ok(h[2].startsWith('NEGA SANGRAMENTO VAGINAL, PERDA DE LÍQUIDO AMNIÓTICO, CORRIMENTO VAGINAL,'));
  assert.equal(E.MODELOS.prenatal.historia.filter(l => l.x === 'mf').length, 2);
});

test('pré-natal: sífilis em tratamento com datas das doses e parceiro', () => {
  const pn = { sifilis: 'EM TRATAMENTO', sif1: '01/12/2026', sif2: '08/12/2026', sifParceiro: 'NÃO', sifParceiroObs: 'convocado' };
  assert.ok(E.montar({ tipo: 'prenatal', pn }).includes('SÍFILIS: EM TRATAMENTO – 1ª DOSE: 01/12/2026 | 2ª DOSE: 08/12/2026 – PARCEIRO TRATADO: NÃO (CONVOCADO)'));
  assert.ok(E.montar({ tipo: 'prenatal', pn: { sifilis: 'EM TRATAMENTO' } }).endsWith('SÍFILIS: EM TRATAMENTO'));
  const f = Array.from(E.faltamPrenatal({ pn: { sifilis: 'EM TRATAMENTO' } }));
  assert.ok(f.includes('data da 1ª dose (sífilis)') && f.includes('parceiro tratado (sífilis)') && !f.includes('sífilis'));
});

test('pré-natal: IG digitada em dias', () => {
  assert.deepEqual([E.igDias('23+4'), E.igDias('8'), E.igDias('36s2d'), E.igDias('40 0'), E.igDias('23+7'), E.igDias('44+0'), E.igDias('abc'), E.igDias('')], [165, 56, 254, 280, null, null, null, null]);
});

test('pré-natal: retorno pela IG igual à periodicidade da calculadora de pré-natal', () => {
  const h = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'pre-natal', 'index.html'), 'utf8');
  const c = { module: { exports: {} } };
  vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(h)[1], c);
  for (let d = 0; d <= 43 * 7; d++) assert.equal(E.retornoPrenatal(d).regra, c.module.exports.retorno(d));
  assert.deepEqual([E.retornoPrenatal(27 * 7 + 6).dias, E.retornoPrenatal(28 * 7).dias, E.retornoPrenatal(35 * 7 + 6).dias, E.retornoPrenatal(36 * 7).dias], [30, 15, 15, 7]);
  assert.equal(E.retornoPrenatal(null), null);
});

test('pré-natal: conduta automática (retorno com a enfermagem, odontologia, nutricionista, vacinas)', () => {
  const ids = r => Array.from(r.linhas).map(l => l.id);
  let r = E.condutaPrenatal({ pn: { ig: '23+4', odonto: '27/11/2026', vacinas: 'EM DIA' } });
  assert.deepEqual(ids(r), []); assert.equal(r.retorno.t, 'RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.');
  r = E.condutaPrenatal({ pn: { ig: '30+0', odonto: 'pendente', obesa: true, vacinas: 'PENDENTES PARA IDADE' } });
  assert.deepEqual(ids(r), ['odonto', 'nutri', 'vacinas']); assert.equal(r.retorno.t, 'RETORNO EM 15 DIAS, EM CONSULTA DE ENFERMAGEM.');
  r = E.condutaPrenatal({ comorb: ['OBESIDADE'], pn: { ig: '37+1', odonto: '' } });
  assert.deepEqual(ids(r), ['odonto', 'nutri']); assert.equal(r.retorno.t, 'RETORNO EM 7 DIAS, EM CONSULTA DE ENFERMAGEM.');
  r = E.condutaPrenatal({ pn: { ig: '20+0', odonto: 'ok', perdaPeso: true } });
  assert.deepEqual(ids(r), ['nutri']);
  r = E.condutaPrenatal({ pn: { ig: '20+0', odonto: 'ok', ganho: -3 } });
  assert.deepEqual(ids(r), []); assert.ok(Array.from(r.alertas).some(a => a.includes('Perda de 3 kg')));
  r = E.condutaPrenatal({ pn: { ig: '41+0', odonto: 'ok' } });
  assert.equal(r.retorno, undefined); assert.ok(Array.from(r.alertas).some(a => a.startsWith('41 semanas')));
  r = E.condutaPrenatal({ pn: { odonto: 'ok' } });
  assert.equal(r.retorno, undefined); assert.equal(Array.from(r.vacinas).length, 0);
});

test('pré-natal: lembrete da dTpa muda com a IG', () => {
  const v = d => Array.from(E.vacinasPrenatal(d))[0];
  assert.ok(v(10 * 7).includes('Ainda antes da janela') && v(24 * 7).includes('dentro da janela preferencial') && v(30 * 7).includes('no máximo até 36 semanas') && v(37 * 7).includes('passou de 36 semanas'));
});

test('conduta automática e retorno entram na conduta, com o retorno por último', () => {
  const t = E.montar({ tipo: 'prenatal', pn: {}, condutaAuto: ['ENCAMINHO PARA ODONTOLOGIA.'], condutaLivre: 'solicito exames', retornoAuto: 'RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.' });
  assert.ok(t.endsWith('CONDUTA:\nENCAMINHO PARA ODONTOLOGIA.\nSOLICITO EXAMES\nRETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.'));
});

test('pré-natal: exames por trimestre e ultrassonografias no texto', () => {
  const ex = { 1: { data: '10/08/2026', itens: { tipagem: 'O positivo', hb: '12,1', sifilis: 'Não reagente', hiv: 'Não reagente' } }, 2: { data: '', itens: { totg: '82 / 140 / 118' } }, 3: { itens: {} } };
  const usgs = [{ tipo: 'morfológica de 2º trimestre', data: '24/11/2026', ig: '21+2', laudo: 'sem alterações' }, { tipo: '', data: '', ig: '', laudo: '' }];
  assert.deepEqual(Array.from(E.examesPrenatal(ex, usgs)), [
    'EXAMES 1º TRIMESTRE (10/08/2026): TIPAGEM E RH: O POSITIVO | HB: 12,1 | SÍFILIS: NÃO REAGENTE | HIV: NÃO REAGENTE',
    'EXAMES 2º TRIMESTRE: TOTG 75 G: 82 / 140 / 118',
    'USG MORFOLÓGICA DE 2º TRIMESTRE (24/11/2026, IG 21+2): SEM ALTERAÇÕES'
  ]);
  const txt = E.montar({ tipo: 'prenatal', pn: {}, pnExames: ex, pnUsgs: usgs, exame: [{ t: 'ACV: SEM SOPROS.' }], hd: 'gestação' });
  assert.ok(txt.includes('ACV: SEM SOPROS.\n\nEXAMES 1º TRIMESTRE (10/08/2026):') && txt.includes('SEM ALTERAÇÕES\n\nHIPÓTESES DIAGNÓSTICAS:'));
  assert.ok(!E.montar({ tipo: 'consulta', pnExames: ex }).includes('EXAMES 1º'));
  assert.equal(Array.from(E.examesPrenatal({}, [])).length, 0);
});

test('pré-natal: lembrete dos exames de rotina sem registro, até o trimestre atual', () => {
  const f = Array.from(E.faltamExames({ 1: { itens: { tipagem: 'O+', hb: '12', sifilis: 'NR', hiv: 'NR', glicemia: '85', urina: 'ok', urocultura: 'neg', hepb: 'NR', hepc: 'NR', htlv: 'NR', toxo: 'x' } } }, 24 * 7));
  assert.equal(f.length, 1); assert.equal(f[0].tri, 2);
  assert.deepEqual(Array.from(f[0].exames), ['Sífilis (teste rápido / sorologia)', 'HIV (teste rápido / sorologia)', 'Urina I', 'Urocultura', 'TOTG 75 g (jejum / 1ª hora / 2ª hora)']);
  assert.equal(Array.from(E.faltamExames({}, 10 * 7)).length, 1);
  assert.equal(Array.from(E.faltamExames({}, 30 * 7)).length, 3);
  assert.equal(Array.from(E.faltamExames({}, null)).length, 0);
  assert.deepEqual([E.EXAMES_PN[1].length, E.EXAMES_PN[2].length, E.EXAMES_PN[3].length], [14, 6, 6]);
});

test('puericultura: aleitamento materno ou complementar e linha da fórmula', () => {
  assert.deepEqual(Array.from(E.aleitamento({ tipo: 'MATERNO' })), ['EM ALEITAMENTO MATERNO.']);
  assert.deepEqual(Array.from(E.aleitamento({ tipo: 'COMPLEMENTAR', formula: 'fórmula infantil de partida', qtd: '90', freq: '3/3 h' })), ['EM ALEITAMENTO COMPLEMENTAR.', 'FÓRMULA: FÓRMULA INFANTIL DE PARTIDA, 90 ML, 3/3 H.']);
  assert.deepEqual(Array.from(E.aleitamento({ qtd: '120 mL', freq: '6x/dia' })), ['FÓRMULA: 120 ML, 6X/DIA.']);
  assert.equal(Array.from(E.aleitamento({})).length, 0); assert.equal(Array.from(E.aleitamento(null)).length, 0);
  const t = E.montar({ historia: ['SONO ADEQUADO.'], aleitamento: { tipo: 'MATERNO' } });
  assert.ok(t.endsWith('SONO ADEQUADO.\nEM ALEITAMENTO MATERNO.'));
  assert.ok(!E.MODELOS.puericultura.historia.some(l => String(l.t || l).includes('ALEITAMENTO')));
});

test('puericultura: tipos de aleitamento e introdução alimentar', () => {
  assert.deepEqual(Array.from(E.aleitamento({ tipo: 'MATERNO EXCLUSIVO' })), ['EM ALEITAMENTO MATERNO EXCLUSIVO.']);
  assert.deepEqual(Array.from(E.aleitamento({ tipo: 'DESMAMADA' })), ['CRIANÇA DESMAMADA.']);
  assert.deepEqual(Array.from(E.aleitamento({ ia: { status: 'NÃO INICIADA' } })), ['INTRODUÇÃO ALIMENTAR: NÃO INICIADA.']);
  assert.deepEqual(Array.from(E.aleitamento({ tipo: 'MISTO', ia: { status: 'INICIADA', inicio: 'aos 6 meses', metodo: ['PARTICIPATIVA'], consist: ['AMASSADA', 'EM PEDAÇOS'], grupos: ['FRUTAS', 'FEIJÕES', 'CARNES'], refeicoes: '2 papas principais e 2 frutas', recebe: [], nenhum: true, obs: 'boa aceitação' } })), [
    'EM ALEITAMENTO MISTO.',
    'INTRODUÇÃO ALIMENTAR: INICIADA AOS 6 MESES. MÉTODO: PARTICIPATIVA. CONSISTÊNCIA: AMASSADA, EM PEDAÇOS. GRUPOS OFERECIDOS: FRUTAS, FEIJÕES, CARNES. REFEIÇÕES: 2 PAPAS PRINCIPAIS E 2 FRUTAS. NÃO RECEBE AÇÚCAR, SAL ADICIONADO, ULTRAPROCESSADOS, SUCOS, MEL OU LEITE DE VACA. BOA ACEITAÇÃO.'
  ]);
  assert.deepEqual(Array.from(E.aleitamento({ ia: { status: 'INICIADA', recebe: ['AÇÚCAR', 'SUCOS'], nenhum: true } })), ['INTRODUÇÃO ALIMENTAR: INICIADA. RECEBE: AÇÚCAR, SUCOS.']);
  assert.equal(Array.from(E.aleitamento({ ia: { metodo: ['BLW'] } })).length, 0);
});

test('puericultura: suplementação selecionável na história e na conduta', () => {
  const S = s => E.suplementos(s), h = s => Array.from(S(s).historia), c = s => Array.from(S(s).conduta).map(l => l.t);
  assert.deepEqual(h({ adtil: { st: 'uso', dose: '2 gotas ao dia' } }), ['REFERE USO REGULAR DE AD-TIL® 2 GOTAS AO DIA.']);
  assert.deepEqual(h({ adtil: { st: 'uso', dose: '2 gotas ao dia' }, sulfato: { st: 'uso', dose: '12 gotas ao dia' }, soro: { st: 'nao' } }), ['REFERE USO REGULAR DE AD-TIL® 2 GOTAS AO DIA E SULFATO FERROSO 12 GOTAS AO DIA. NÃO ESTÁ EM USO DE SORO FISIOLÓGICO.']);
  assert.deepEqual(h({ adtil: { st: 'nao' }, sulfato: { st: 'nao' }, soro: { st: 'nao' } }), ['NÃO ESTÁ EM USO DE AD-TIL®, SULFATO FERROSO E SORO FISIOLÓGICO.']);
  assert.deepEqual(h({ adtil: { dose: '2 gotas ao dia' }, sulfato: { dose: '12 gotas ao dia' }, soro: {} }), []);
  assert.deepEqual(c({ adtil: { st: 'uso', dose: '2 gotas ao dia' }, sulfato: { st: 'uso', dose: '12 gotas ao dia' } }), ['ORIENTO MANTER AD-TIL® 2 GOTAS AO DIA.', 'ORIENTO MANTER SULFATO FERROSO 12 GOTAS AO DIA.']);
  assert.deepEqual(c({ sulfato: { st: 'nao', dose: '12 gotas ao dia', cd: 'iniciar' } }), ['PRESCREVO SULFATO FERROSO 12 GOTAS AO DIA.']);
  assert.deepEqual(c({ sulfato: { st: 'uso', dose: '12 gotas ao dia', cd: 'suspender' } }), ['SUSPENDO SULFATO FERROSO.']);
  assert.deepEqual(c({ adtil: { st: 'nao' }, sulfato: {} }), []);
  assert.ok(!E.MODELOS.puericultura.historia.concat(E.MODELOS.puericultura.conduta).some(l => String(l.t || l).includes('AD-TIL')));
  assert.ok(E.montar({ historia: ['SONO ADEQUADO.'], supl: { adtil: { st: 'uso', dose: '2 gotas ao dia' } }, aleitamento: { tipo: 'MATERNO' } }).endsWith('SONO ADEQUADO.\nREFERE USO REGULAR DE AD-TIL® 2 GOTAS AO DIA.\nEM ALEITAMENTO MATERNO.'));
});

test('puericultura: esquema do sulfato ferroso pela idade (6–9 meses, pausa, 12–15 meses)', () => {
  const f = m => { const r = E.sulfatoFase(m); return r && r.fase; };
  assert.deepEqual([0, 5, 6, 8, 9, 11, 12, 14, 15, 24].map(f), ['antes', 'antes', 'ciclo1', 'ciclo1', 'pausa', 'pausa', 'ciclo2', 'ciclo2', 'fim', 'fim']);
  assert.deepEqual([E.sulfatoFase(7).usar, E.sulfatoFase(10).usar, E.sulfatoFase(13).usar, E.sulfatoFase(16).usar], [true, false, true, false]);
  assert.equal(E.sulfatoFase(null), null); assert.equal(E.sulfatoFase(undefined), null);
});

test('pré-natal: IG de hoje e DPP calculadas pela 1ª USG ou pela DUM', () => {
  const D = x => { const r = E.datarPrenatal(x); return [r.igTexto, r.dpp, r.metodo]; };
  assert.deepEqual(D({ hoje: '12/12/2026', usgData: '24/11/2026', usgIg: '21+2' }), ['23+6', '04/04/2027', 'USG']);
  assert.deepEqual(D({ hoje: '12/12/2026', dum: '20/06/2026' }), ['25+0', '27/03/2027', 'DUM']);
  assert.deepEqual(D({ hoje: '12/12/2026', usgData: '24/11/2026', usgIg: '21+2', dum: '20/06/2026' }), ['23+6', '04/04/2027', 'USG'], 'com as duas, vale a USG');
  assert.deepEqual(D({ hoje: '12/12/2026', usgData: '24/11/2026', usgIg: '21+2', dum: '20/06/2026', base: 'DUM' }), ['25+0', '27/03/2027', 'DUM'], 'salvo escolha da DUM');
  assert.deepEqual(D({ hoje: '24/11/2026', usgData: '24/11/2026', usgIg: '21+2' }), ['21+2', '04/04/2027', 'USG'], 'no dia da USG, a IG é a do exame');
  assert.deepEqual(D({ hoje: '12/12/2026' }), ['', '', null]);
  assert.deepEqual(D({ hoje: '12/12/2026', usgData: '24/11/2026' }), ['', '', null], 'USG sem IG não calcula');
  assert.deepEqual(D({ hoje: '', dum: '20/06/2026' }), ['', '27/03/2027', 'DUM'], 'sem data da consulta: só a DPP');
  assert.ok(E.datarPrenatal({ hoje: '', dum: '20/06/2026' }).aviso.includes('data da consulta'));
  assert.ok(E.datarPrenatal({ hoje: '12/12/2026', dum: '20/06/2027' }).aviso.includes('fora de 0 a 43 semanas'));
  assert.ok(E.datarPrenatal({ hoje: '12/12/2028', dum: '20/06/2026' }).aviso.includes('fora de 0 a 43 semanas'));
  assert.equal(E.dataLer('31/02/2026'), null); assert.equal(E.dataLer('2026-12-12'), null); assert.equal(E.dataLer('1/3/2026'), E.dataLer('01/03/2026'));
  assert.deepEqual(D({ hoje: '01/03/2028', dum: '29/02/2028' }), ['0+1', '05/12/2028', 'DUM'], 'ano bissexto');
});

test('pré-natal: peso no bloco de dados (IMC pré-gestacional, ganho e nutricionista)', () => {
  const p = E.pesoPrenatal({ altura: '160', pesoPre: '80', peso: '78,5' });
  assert.equal(E.fmt(p.imc, 1), '31,2'); assert.equal(E.fmt(p.ganho, 1), '-1,5');
  assert.deepEqual([E.pesoPrenatal({}).imc, E.pesoPrenatal({ altura: '1,60', pesoPre: '80' }).imc, E.pesoPrenatal({ pesoPre: '60', peso: '66' }).ganho], [null, null, 6]);
  assert.ok(E.montar({ tipo: 'prenatal', pn: { altura: '160', pesoPre: '62', peso: '68,5' } }).endsWith('PESO PRÉ-GESTACIONAL: 62 KG | PESO ATUAL: 68,5 KG | GANHO: +6,5 KG | IMC PRÉ-GESTACIONAL: 24,2 KG/M²'));
  let r = E.condutaPrenatal({ pn: { ig: '20+0', odonto: 'ok', altura: '160', pesoPre: '80', peso: '78,5' } });
  assert.deepEqual(Array.from(r.linhas).map(l => l.id), ['nutri']); assert.ok(Array.from(r.alertas).some(a => a.includes('Perda de 1,5 kg')));
  r = E.condutaPrenatal({ pn: { ig: '20+0', odonto: 'ok', altura: '160', pesoPre: '62', peso: '68' } });
  assert.deepEqual(Array.from(r.linhas).map(l => l.id), []);
});

test('pré-natal: suplementos, parceiro, método, maternidade e plano de parto na conduta', () => {
  assert.equal(E.suplGestante({ fe: { uso: true, dose: '40 mg' }, fol: { uso: true, dose: '0,2 mg/mL, 40 gotas' }, ca: { uso: true, dose: '' } }), 'MANTER USO REGULAR DE SULFATO FERROSO 40 MG, ÁCIDO FÓLICO 0,2 MG/ML, 40 GOTAS E CÁLCIO CONFORME PRESCRIÇÃO.');
  assert.equal(E.suplGestante({ fe: { uso: false, dose: '40 mg' }, fol: { uso: true, dose: '0,2 mg/mL, 40 gotas' } }), 'MANTER USO REGULAR DE ÁCIDO FÓLICO 0,2 MG/ML, 40 GOTAS CONFORME PRESCRIÇÃO.');
  assert.equal(E.suplGestante({ fe: { uso: false }, fol: { uso: false }, ca: { uso: false } }), '');
  assert.equal(E.suplGestante({ fe: { uso: true, dose: '40 mg' }, ca: { uso: true, dose: '500 mg, 2 cp' }, aas: { uso: true, dose: '100 mg, 1 cp ao dia' } }), 'MANTER USO REGULAR DE SULFATO FERROSO 40 MG, CÁLCIO 500 MG, 2 CP E ÁCIDO ACETILSALICÍLICO 100 MG, 1 CP AO DIA CONFORME PRESCRIÇÃO.'); assert.equal(E.suplGestante(null), '');
  const r = E.condutaPrenatal({ pn: { ig: '23+4', odonto: '', vacinas: 'EM DIA', parceiro: 'Fulano – pendente pré natal do homem', mac: 'DIU', macObs: 'de cobre', mater: 'Maternidade Interlagos', plano: 'ORIENTADO', supl: { fe: { uso: true, dose: '40 mg' } } } });
  const L = E.ordenar(Array.from(r.linhas).concat([r.retorno])).map(l => l.t);
  assert.deepEqual(L, ['RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.', 'MANTER USO REGULAR DE SULFATO FERROSO 40 MG CONFORME PRESCRIÇÃO.', 'ENCAMINHO À AVALIAÇÃO ODONTOLÓGICA.', 'PLANEJAMENTO FAMILIAR / MÉTODO APÓS O PARTO: DIU (DE COBRE).', 'PARCEIRO ORIENTADO PARA O PRÉ-NATAL DO PARCEIRO – AGENDAR CONSULTA MÉDICA.', 'MATERNIDADE DE REFERÊNCIA: MATERNIDADE INTERLAGOS.', 'PLANO DE PARTO: ORIENTADO.']);
  assert.ok(!Array.from(E.condutaPrenatal({ pn: { ig: '23+4', odonto: 'ok', parceiro: 'pré natal do homem já realizado' } }).linhas).some(l => l.id === 'parceiro'));
});

test('pré-natal: orientações do médico já marcadas e conduta na ordem definida', () => {
  const C = E.MODELOS.prenatal.conduta;
  assert.equal(C.length, 10); assert.ok(C.every(l => l.on === true && typeof l.o === 'number'));
  assert.equal(C[0].t, 'MANTER ACOMPANHAMENTO PRÉ-NATAL CONFORME CRONOGRAMA DA UNIDADE.'); assert.ok(C[C.length - 1].t.startsWith('PACIENTE ESCLARECIDA'));
  assert.ok(C.some(l => l.t === 'ORIENTO A PRÁTICA DE ATIVIDADE FÍSICA LEVE A MODERADA.') && C.some(l => l.t.includes('PERDA DE LÍQUIDO VAGINAL')));
  const o = E.ordenar([{ t: 'livre' }, { t: 'fecho', o: 99 }, { t: 'retorno', o: 15 }, { t: 'primeira', o: 10 }, { t: 'livre 2' }]).map(l => l.t);
  assert.deepEqual(o, ['primeira', 'retorno', 'livre', 'livre 2', 'fecho']);
  ['adulto', 'puericultura', 'puerperio', 'mental'].forEach(k => assert.ok(!E.MODELOS[k].conduta.some(l => l.on), k + ': nada pré-marcado'));
});
