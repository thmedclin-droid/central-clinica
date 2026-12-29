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
  assert.equal(E.tabagismo({ status: 'atual', cig: '20', anos: '15' }), 'TABAGISTA, 20 CIGARROS/DIA (1 MAÇO) HÁ 15 ANOS, CARGA TABÁGICA DE 15 MAÇOS-ANO.');
  assert.equal(E.tabagismo({ status: 'ex', cig: '10', anos: '15', parou: '4 anos' }), 'EX-TABAGISTA, 10 CIGARROS/DIA (0,5 MAÇO) POR 15 ANOS, CARGA TABÁGICA DE 7,5 MAÇOS-ANO, CESSOU HÁ 4 ANOS.');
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
  assert.deepEqual([M.puericultura.historia.length, M.puericultura.exame.length, M.puericultura.conduta.length, M.puericultura.grupos.length], [8, 14, 7, 5]);
  assert.deepEqual([M.puerperio.exame.length, M.puerperio.conduta.length], [11, 9]);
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
    'MOTIVO DA CONSULTA: RETORNO DE ROTINA', '',
    'AP. PATOLÓGICOS: HAS, DM2, ASMA.', 'MUC: LOSARTANA POTÁSSICA 50 MG 1-0-1', 'ALERGIA: NEGA.',
    'ANTECEDENTES GINECO-OBSTÉTRICOS:', 'DUM: 01/11/2026 | MENARCA: 12 ANOS', 'G2 P2 C1 A0', 'QUEIXAS VAGINAIS: NEGA.', '',
    'HÁBITOS: CAMINHADA, INTENSIDADE MODERADA, 3X/SEMANA.', 'SONO: PRESERVADO.', 'HÁBITO INTESTINAL REGULAR.', 'TABAGISMO: NEGA.', 'ETILISMO: SOCIAL.', 'DROGAS: NEGA.', 'INGESTA HÍDRICA: 2 L/DIA.', '',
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
  assert.ok(t.includes('NEGA QUEIXAS E INTERCORRÊNCIAS DESDE A ÚLTIMA CONSULTA.'));
  assert.ok(t.endsWith('CONDUTA:\nORIENTO MANTER VACINAÇÃO CONFORME CALENDÁRIO VIGENTE.\n\nAGENDAMENTOS:\nRETORNO CONFORME CRONOGRAMA DE PUERICULTURA DA UNIDADE.\n\nGRUPOS EDUCATIVOS:\n• ATÉ 3 MESES:\nENCAMINHO PARA GRUPO DE INCENTIVO AO ALEITAMENTO MATERNO E FORTALECIMENTO DO VÍNCULO MÃE-BEBÊ.\nLOCAL: SALA DE REUNIÕES DA UBS SÃO JORGE.\nDATA: 1ª TERÇA-FEIRA DO MÊS.\nHORÁRIO: 10H ÀS 11H.'));
  assert.ok(!t.includes('EXAME FÍSICO'));
});

test('puerpério: títulos próprios', () => {
  const M = E.MODELOS.puerperio;
  const t = E.montar({ sexo: 'f', tituloExame: M.tituloExame, exame: M.exame, tituloConduta: M.tituloConduta, conduta: M.conduta });
  assert.ok(t.includes('EXAME FÍSICO PUERPERAL:\nBEG, LOTE, CORADA') && t.includes('CONDUTA E ORIENTAÇÕES:\n') && /AGENDAMENTOS:\nENCAMINHO AO GRUPO DE PLANEJAMENTO REPRODUTIVO E LARC\.$/.test(t) && !E.montar({ sexo: 'f', conduta: M.conduta, parte: 'conduta' }).includes('GRUPO DE PLANEJAMENTO'));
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
    'SÍFILIS: NEGA TRATAMENTO', 'ACOMPANHAMENTO PNAR: ENCAMINHADA', 'ANT. GINECO-OBSTÉTRICOS: G4P3A0', 'AP. PATOLÓGICOS: NEGA', 'MUC: NEGA',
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

test('conduta automática na conduta; retorno na seção de agendamentos', () => {
  const t = E.montar({ tipo: 'prenatal', pn: {}, condutaAuto: ['ENCAMINHO PARA ODONTOLOGIA.'], condutaLivre: 'solicito exames', retornoAuto: 'RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.' });
  assert.ok(t.endsWith('CONDUTA:\nENCAMINHO PARA ODONTOLOGIA.\nSOLICITO EXAMES\n\nAGENDAMENTOS:\nRETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.'));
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
  assert.deepEqual(h({ adtil: { st: 'uso', dose: '2 gotas ao dia' } }), ['MUC: AD-TIL® 2 GOTAS AO DIA']);
  assert.deepEqual(h({ adtil: { st: 'uso', dose: '2 gotas ao dia' }, sulfato: { st: 'uso', dose: '12 gotas ao dia' }, soro: { st: 'nao' } }), ['MUC: AD-TIL® 2 GOTAS AO DIA | SULFATO FERROSO 12 GOTAS AO DIA', 'NÃO ESTÁ EM USO DE SORO FISIOLÓGICO.']);
  assert.deepEqual(h({ adtil: { st: 'nao' }, sulfato: { st: 'nao' }, soro: { st: 'nao' } }), ['NÃO ESTÁ EM USO DE AD-TIL®, SULFATO FERROSO E SORO FISIOLÓGICO.']);
  assert.deepEqual(h({ adtil: { dose: '2 gotas ao dia' }, sulfato: { dose: '12 gotas ao dia' }, soro: {} }), []);
  assert.deepEqual(c({ adtil: { st: 'uso', dose: '2 gotas ao dia' }, sulfato: { st: 'uso', dose: '12 gotas ao dia' } }), ['ORIENTO MANTER AD-TIL® 2 GOTAS AO DIA.', 'ORIENTO MANTER SULFATO FERROSO 12 GOTAS AO DIA.']);
  assert.deepEqual(c({ sulfato: { st: 'nao', dose: '12 gotas ao dia', cd: 'iniciar' } }), ['PRESCREVO SULFATO FERROSO 12 GOTAS AO DIA.']);
  assert.deepEqual(c({ sulfato: { st: 'uso', dose: '12 gotas ao dia', cd: 'suspender' } }), ['SUSPENDO SULFATO FERROSO.']);
  assert.deepEqual(c({ adtil: { st: 'nao' }, sulfato: {} }), []);
  assert.ok(!E.MODELOS.puericultura.historia.concat(E.MODELOS.puericultura.conduta).some(l => String(l.t || l).includes('AD-TIL')));
  assert.ok(E.montar({ historia: ['SONO ADEQUADO.'], supl: { adtil: { st: 'uso', dose: '2 gotas ao dia' } }, aleitamento: { tipo: 'MATERNO' } }).endsWith('SONO ADEQUADO.\nMUC: AD-TIL® 2 GOTAS AO DIA\nEM ALEITAMENTO MATERNO.'));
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
  assert.ok(E.montar({ tipo: 'prenatal', pn: { altura: '160', pesoPre: '62', peso: '68,5' } }).endsWith('PESO PRÉ-GESTACIONAL: 62 KG | PESO ATUAL: 68,5 KG | GANHO: +6,5 KG | IMC PRÉ-GESTACIONAL: 24,2 KG/M² (ADEQUADO)'));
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
  assert.deepEqual(L, ['RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.', 'MANTER USO REGULAR DE SULFATO FERROSO 40 MG CONFORME PRESCRIÇÃO.', 'ENCAMINHO À AVALIAÇÃO ODONTOLÓGICA.', 'PLANEJAMENTO FAMILIAR / MÉTODO APÓS O PARTO: DIU (DE COBRE).', 'ORIENTO O PARCEIRO PARA O PRÉ-NATAL DO PARCEIRO – AGENDAR CONSULTA MÉDICA.', 'MATERNIDADE DE REFERÊNCIA: MATERNIDADE INTERLAGOS.', 'PLANO DE PARTO: ORIENTADO.']);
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

// ---------- Medicações em forma curta e Rotina HAS/DM (dados fictícios)
test('medicações: nome + concentração e posologia no esquema manhã-tarde-noite', () => {
  const m = (nome, dose, freq) => E.medTexto({ nome, dose, freq });
  assert.equal(m('metformina, cloridrato 850 mg comprimido', '1', '8/8 h'), 'METFORMINA 850 MG 1-1-1');
  assert.equal(m('enalapril, maleato 20 mg comprimido', '1', '12/12 h'), 'ENALAPRIL 20 MG 1-0-1');
  assert.equal(m('gliclazida 60 mg comprimido de liberação prolongada', '1', 'pela manhã'), 'GLICLAZIDA 60 MG 1-0-0');
  assert.equal(m('sinvastatina 20 mg comprimido', '1 cp', 'à noite'), 'SINVASTATINA 20 MG 0-0-1');
  assert.equal(m('losartana potássica 50 mg comprimido', '2', '12/12 horas'), 'LOSARTANA POTÁSSICA 50 MG 2-0-2');
  assert.equal(m('hidroclorotiazida 25 mg comprimido', '1/2', 'manhã'), 'HIDROCLOROTIAZIDA 25 MG 1/2-0-0');
  assert.equal(m('atenolol 50 mg comprimido', '1-0-1', ''), 'ATENOLOL 50 MG 1-0-1');
  assert.equal(m('insulina humana NPH 100 UI/mL suspensão injetável caneta', '32 / 6 /18', ''), 'INSULINA NPH 32-6-18 UI');
  assert.equal(m('insulina humana regular 100 UI/mL solução injetável caneta', '2-6-0', ''), 'INSULINA REGULAR 2-6-0 UI');
  assert.equal(m('Harpagophytum procumbens(Burch.) DC. (garra do diabo) harpagosídeo 5 mg a 50 mg comprimido', '1', '12/12 h'), 'GARRA DO DIABO 1-0-1');
  assert.equal(m('levodopa 100 mg + benserazida 25 mg comprimido', '1', '8/8 h'), 'LEVODOPA 100 MG + BENSERAZIDA 25 MG 1-1-1');
  // fora do esquema: dose e intervalo por extenso
  assert.equal(m('omeprazol 20 mg cápsula', '1', 'em jejum'), 'OMEPRAZOL 20 MG 01 CÁPS EM JEJUM');
  assert.equal(m('dipirona 500 mg comprimido', '1', '6/6 h'), 'DIPIRONA 500 MG 01 CP DE 6/6 HORAS');
  assert.equal(m('losartana 50mg', 'meio cp', 'à noite'), 'LOSARTANA 50MG MEIO CP À NOITE');
  assert.equal(m('enalapril, maleato 20 mg comprimido', '', '12/12 h'), 'ENALAPRIL 20 MG DE 12/12 HORAS');
  assert.equal(m('AAS', '', ''), 'AAS'); assert.equal(m('', '1', '8/8 h'), '');
});
test('rotina: METS-VF pela equação publicada e TFGe igual à da calculadora de função renal', () => {
  const x = { sexo: 'm', idade: '50', glicemia: '100', tg: '150', hdl: '45', peso: '85,75', altura: '175', cintura: '96,25' };
  const imc = 85.75 / 1.75 ** 2, ir = Math.log(2 * 100 + 150) * imc / Math.log(45);
  const esp = 4.466 + 0.011 * Math.log(ir) ** 3 + 3.239 * Math.log(96.25 / 175) ** 3 + 0.319 + 0.594 * Math.log(50);
  assert.ok(Math.abs(E.metsVf(x) - esp) < 1e-9); assert.ok(Math.abs(esp - 7.003) < 0.001);
  assert.ok(Math.abs(E.metsVf({ ...x, sexo: 'f' }) - (esp - 0.319)) < 1e-9, 'mulher: sem o termo de sexo');
  for (const k of Object.keys(x)) assert.equal(E.metsVf({ ...x, [k]: '' }), null, 'sem ' + k);
  assert.equal(E.metsVf({ ...x, altura: '1,75' }), null, 'altura em metros não é aceita');
  const hr = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'funcao-renal', 'index.html'), 'utf8'), cr = { module: { exports: {} } };
  vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(hr)[1], cr); const R = cr.module.exports;
  for (const [c, i, s] of [['1,1', '62', 'm'], ['0,8', '45', 'f'], ['2,3', '78', 'f'], ['0,6', '30', 'm']]) assert.ok(Math.abs(E.tfgCkd(c, i, s) - R.ckd2021(R.num ? R.num(c) : parseFloat(c.replace(',', '.')), +i, s)) < 1e-9, c + ' ' + i + ' ' + s);
  assert.equal(E.tfgCkd('1,1', '', 'm'), null); assert.equal(E.tfgCkd('1,1', '62', null), null);
});
const RT = (o = {}) => ({ modelo: 'rotina', sexo: 'm', comorb: ['HAS', 'DM2'], go: {}, hab: { tab: {} }, meds: [], exame: [], ...o, rt: { hoje: '14/12/2026', idade: '62', pas: '148', pad: '92', peso: '92', altura: '172', cintura: '108', oftalmo: 'SIM', oftalmoData: '10/08/2026', risco: 'ALTO', lab: { data: '01/12/2026', itens: { hba1c: '8,1', cr: '1,1', glicemia: '162', ldl: '128', ct: '214', tg: '210', hdl: '38' } }, ...(o.rt || {}) } });
const ids = r => Array.from(r.linhas).map(l => l.id), lin = (r, id) => Array.from(r.linhas).find(l => l.id === id);
test('rotina: sinais vitais, exames na ordem do laudo e avisos do que falta', () => {
  const r = E.rotina(RT());
  assert.deepEqual(Array.from(r.sv), ['SINAIS VITAIS E MEDIDAS: PA: 148X92 MMHG | PESO: 92 KG | ALTURA: 172 CM | IMC: 31,1 KG/M² (SOBREPESO) | CIRCUNFERÊNCIA ABDOMINAL: 108 CM (RISCO CARDIOMETABÓLICO MUITO AUMENTADO)', 'AVALIAÇÃO OFTALMOLÓGICA: REALIZADA EM 10/08/2026']);
  assert.deepEqual(Array.from(r.lab), ['EXAMES LABORATORIAIS (01/12/2026):', 'HBA1C: 8,1% | CREATININA: 1,1 | GLICEMIA: 162 | COLESTEROL TOTAL: 214 | TRIGLICERÍDEOS: 210 | HDL: 38 | LDL: 128', 'DM2 DESCOMPENSADO (HBA1C 8,1% EM 01/12/2026; META < 7,0%).', 'TFGE (CKD-EPI 2021): 75,9 ML/MIN/1,73 M²']);
  assert.equal(Array.from(r.faltam).length, 0);
  const v = E.rotina(RT({ rt: { pas: '', peso: '', altura: '', cintura: '', oftalmo: null, lab: { itens: {} } } }));
  assert.deepEqual(Array.from(v.faltam), ['PA', 'peso', 'altura', 'circunferência abdominal', 'avaliação oftalmológica']);
  assert.equal(Array.from(v.sv).length, 0); assert.equal(Array.from(v.lab).length, 0); assert.equal(v.mets, null);
  assert.equal(Array.from(E.rotina(RT({ comorb: [], rt: { pas: '', oftalmo: null } })).faltam).length, 0, 'sem HAS/DM nada é obrigatório');
});
test('rotina: oftalmologia anual, metas e retorno pela categoria de risco', () => {
  assert.ok(!ids(E.rotina(RT())).includes('oftalmo'), 'avaliação há menos de 1 ano: sem encaminhamento');
  const velho = E.rotina(RT({ rt: { oftalmoData: '10/08/2025' } }));
  assert.ok(ids(velho).includes('oftalmo') && Array.from(velho.sv)[1].endsWith('(HÁ MAIS DE 1 ANO)'));
  const nao = E.rotina(RT({ rt: { oftalmo: 'NAO' } })); assert.ok(ids(nao).includes('oftalmo') && Array.from(nao.sv)[1] === 'AVALIAÇÃO OFTALMOLÓGICA: NÃO REALIZADA');
  for (const [cat, ldl, ret] of [['BAIXO', 115, 'RETORNO EM 6 MESES'], ['INTERMEDIÁRIO', 100, 'RETORNO EM 3 MESES'], ['ALTO', 70, 'RETORNO EM 1 MÊS'], ['MUITO ALTO', 50, 'RETORNO EM 1 MÊS']]) {
    const r = E.rotina(RT({ rt: { risco: cat } }));
    assert.equal(lin(r, 'pti_ldl').t, 'LDL-COLESTEROL: < ' + ldl + ' MG/DL'); assert.ok(lin(r, 'retorno').t.startsWith(ret + ' CONSULTA MÉDICA'));
    assert.equal(lin(r, 'risco').t, 'RISCO CARDIOVASCULAR CLASSIFICADO COMO ' + cat + ' PELO ESCORE PREVENT (SBC 2025), COM BASE NOS EXAMES APRESENTADOS PELO PACIENTE.');
  }
  const sem = E.rotina(RT({ rt: { risco: null } }));
  assert.ok(!ids(sem).includes('retorno') && !ids(sem).includes('risco') && lin(sem, 'pti_ldl').t.includes('< 100') && Array.from(sem.alertas).some(a => a.includes('Risco cardiovascular não informado')));
  assert.ok(!JSON.stringify(E.rotina(RT())).includes('FRAMINGHAM'));
});
test('rotina: orientações mudam com DM, IMC e idade; seções #PTI# e #AGENDAMENTOS#', () => {
  const dm = E.rotina(RT()), has = E.rotina(RT({ comorb: ['HAS'], rt: { idade: '48', peso: '70' } }));
  assert.ok(['hba1c', 'pes', 'pti_hba1c', 'peso', 'mets'].every(i => ids(dm).includes(i)));
  assert.ok(lin(dm, 'dieta').t.includes('HIPOSSÓDICO (INGESTÃO DE SÓDIO < 5G/DIA DE SAL), HIPOCALÓRICO E HIPOGLICÍDICO'));
  assert.equal(lin(dm, 'enf').t, 'ENCAMINHO PARA AGENDAMENTO DE CONSULTA DE ENFERMAGEM PARA CUIDADOS DOS PÉS E REALIZAÇÃO DE AMPI.');
  assert.ok(!['hba1c', 'pes', 'pti_hba1c', 'peso', 'enf'].some(i => ids(has).includes(i)), 'só hipertenso, IMC < 25, < 60 anos');
  assert.ok(lin(has, 'dieta').t.includes('SAUDÁVEL, HIPOSSÓDICO (INGESTÃO DE SÓDIO < 5G/DIA DE SAL), COM REDUÇÃO'));
  assert.equal(lin(E.rotina(RT({ comorb: ['DM2 INSULINO-DEPENDENTE'], rt: { idade: '48' } })), 'enf').t, 'ENCAMINHO PARA AGENDAMENTO DE CONSULTA DE ENFERMAGEM PARA CUIDADOS DOS PÉS.');
  const s = E.secoesRotina(Array.from(dm.linhas).concat(Array.from(E.MODELOS.rotina.conduta), [{ t: 'solicito exames' }]));
  const c = Array.from(s.conduta).map(l => l.t), b = Array.from(s.blocos).map(x => Array.from(x));
  assert.equal(c[0], '- PRESCRIÇÃO MANTIDA CONFORME PRONTUÁRIO.'); assert.ok(c.includes('- SOLICITO EXAMES') && c.every(t => t.startsWith('- ')));
  assert.deepEqual(b[0], ['#PTI#', '- PRESSÃO ARTERIAL: PAS < 130 MMHG E PAD < 80 MMHG;', '- HEMOGLOBINA GLICADA (HBA1C): < 7,0%;', '- LDL-COLESTEROL: < 70 MG/DL;', '- COLESTEROL TOTAL: < 190 MG/DL;', '- TRIGLICERÍDEOS: < 150 MG/DL.']);
  assert.equal(b[1][0], 'ORIENTO A IMPORTÂNCIA DO ACOMPANHAMENTO MULTIPROFISSIONAL E DAS CONSULTAS REGULARES NA UNIDADE DE SAÚDE.');
  assert.deepEqual(b[2].map(t => t.slice(0, 24)), ['#AGENDAMENTOS#', '- RETORNO EM 1 MÊS CONSUL', '- ENCAMINHO PARA AGENDAME', '- ENCAMINHO PARA AGENDAME', '- ENCAMINHO AO GRUPO GARR'].map(t => t.slice(0, 24)));
  assert.ok(b[2][2].includes('NUTRICIONISTA') && b[2][3].includes('ENFERMAGEM') && !b[2].join().includes('FARMACÊUTICA'), 'farmacêutica só com motivo marcado');
  assert.ok(E.MODELOS.rotina.conduta.every(l => l.on) && Array.from(E.MODELOS.rotina.exame).length === 6);
});

test('rotina: meta de HbA1c por perfil (PCDT) e DM2 compensado ou descompensado', () => {
  const hi = fs.readFileSync(path.join(__dirname, '..', 'ferramentas', 'insulinizacao-dm2', 'index.html'), 'utf8'), ci = { module: { exports: {} } };
  vm.runInNewContext(/<script id="motor">([\s\S]*?)<\/script>/.exec(hi)[1], ci);
  for (const p of Array.from(ci.module.exports.PERFIS)) assert.equal(E.PERFIS_A1C[p.id].a1c, p.a1c, 'mesma meta da calculadora de insulinização: ' + p.id);
  const st = (perfil, hba1c) => { const r = E.rotina(RT({ rt: { perfil, lab: { data: '01/12/2026', itens: { hba1c } } } })); return [r.dmStatus, lin(r, 'pti_hba1c').t]; };
  assert.deepEqual(st('adulto', '6,9'), ['COMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 7,0%']);
  assert.deepEqual(st('adulto', '7,0'), ['DESCOMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 7,0%']);
  assert.deepEqual(st(undefined, '7,8'), ['DESCOMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 7,0%'], 'sem perfil: adulto');
  assert.deepEqual(st('idoso', '7,4'), ['COMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 7,5%']);
  assert.deepEqual(st('comprometido', '7,8'), ['COMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 8,0%']);
  assert.deepEqual(st('comprometido', '8,1'), ['DESCOMPENSADO', 'HEMOGLOBINA GLICADA (HbA1c): < 8,0%']);
  assert.deepEqual(st('muito', '9,5'), [null, 'HEMOGLOBINA GLICADA (HbA1c): EVITAR SINTOMAS DE HIPERGLICEMIA OU HIPOGLICEMIA']);
  const sem = E.rotina(RT({ rt: { lab: { itens: {} } } })); assert.equal(sem.dmStatus, null); assert.ok(Array.from(sem.alertas).some(a => a.includes('HbA1c não preenchida')));
  assert.equal(E.rotina(RT({ comorb: ['HAS'] })).dmStatus, null, 'sem DM não há status');
  assert.ok(Array.from(E.rotina(RT({ rt: { lab: { data: '01/12/2026', itens: { hba1c: '6,5' } } } })).lab).includes('DM2 COMPENSADO (HBA1C 6,5% EM 01/12/2026; META < 7,0%).'));
});
test('rotina: textos das guias de encaminhamento', () => {
  const todos = { oftalmo: true, nutri: true, enf: true, farm: true };
  const e = RT({ meds: [{ nome: 'metformina, cloridrato 850 mg comprimido', dose: '1', freq: '8/8 h' }, { nome: 'enalapril, maleato 20 mg comprimido', dose: '1', freq: '12/12 h' }], rt: { oftalmoData: '10/08/2025', farm: { poli: true, dif: true } } });
  const g = Object.fromEntries(Array.from(E.encaminhamentos(e, todos)).map(x => [x.id, x.texto]));
  assert.equal(g.oftalmo, 'PACIENTE HIPERTENSO E COM DM2 DESCOMPENSADO, 62 ANOS.\nHBA1C 8,1% (01/12/2026), META < 7,0%.\nÚLTIMA AVALIAÇÃO OFTALMOLÓGICA EM 10/08/2025.\nSOLICITO AVALIAÇÃO DE ROTINA, COM FUNDOSCOPIA, PARA RASTREAMENTO E MONITORAMENTO DE POSSÍVEIS COMPLICAÇÕES MICROVASCULARES.');
  assert.equal(g.nutri, 'PACIENTE HIPERTENSO E COM DM2 DESCOMPENSADO, 62 ANOS.\nIMC 31,1 KG/M² (SOBREPESO) | CIRCUNFERÊNCIA ABDOMINAL 108 CM (RISCO CARDIOMETABÓLICO MUITO AUMENTADO) | HBA1C 8,1% | LDL 128 MG/DL | TRIGLICERÍDEOS 210 MG/DL.\nSOLICITO AVALIAÇÃO E ACOMPANHAMENTO NUTRICIONAL POR SOBREPESO, DM2 FORA DA META GLICÊMICA, DISLIPIDEMIA FORA DA META E HAS.');
  assert.equal(g.enf, 'PACIENTE HIPERTENSO E COM DM2 DESCOMPENSADO, 62 ANOS.\nSOLICITO CONSULTA DE ENFERMAGEM PARA AVALIAÇÃO E CUIDADO DOS PÉS, COM PREVENÇÃO DE LESÕES, ÚLCERAS E OUTRAS COMPLICAÇÕES RELACIONADAS AO DIABETES E REALIZAÇÃO DE AMPI (62 ANOS).');
  assert.equal(g.farm, 'PACIENTE HIPERTENSO E COM DM2 DESCOMPENSADO, 62 ANOS.\nEM USO DE 2 MEDICAÇÕES: METFORMINA 850 MG 1-1-1 | ENALAPRIL 20 MG 1-0-1.\nSOLICITO CONSULTA FARMACÊUTICA POR POLIFARMÁCIA E DIFICULDADE NO USO DAS MEDICAÇÕES, PARA REFORÇO DAS ORIENTAÇÕES SOBRE ARMAZENAMENTO, MANUSEIO, HORÁRIOS DE ADMINISTRAÇÃO, ADESÃO E VALIDADE DOS MEDICAMENTOS.');
  assert.ok(ids(E.rotina(e)).includes('farm') && !ids(E.rotina(RT())).includes('farm'));
  assert.equal(Array.from(E.encaminhamentos(e, {})).length, 0, 'nada marcado, nada gerado');
  assert.equal(Array.from(E.encaminhamentos(RT(), todos)).some(x => x.id === 'farm'), false, 'farmacêutica só com motivo');
  const m = Array.from(E.encaminhamentos(RT({ sexo: 'f', comorb: ['HAS'], rt: { idade: '48', peso: '60', oftalmo: 'NAO', lab: { itens: {} } } }), todos));
  assert.deepEqual(m.map(x => x.id), ['oftalmo', 'nutri'], 'hipertensa de 48 anos: sem pés nem AMPI');
  assert.equal(m[0].texto, 'PACIENTE HIPERTENSA, 48 ANOS.\nAVALIAÇÃO OFTALMOLÓGICA AINDA NÃO REALIZADA.\nSOLICITO AVALIAÇÃO DE ROTINA, COM FUNDOSCOPIA, PARA RASTREAMENTO E MONITORAMENTO DE POSSÍVEIS COMPLICAÇÕES MICROVASCULARES.');
  assert.ok(m[1].texto.endsWith('SOLICITO AVALIAÇÃO E ACOMPANHAMENTO NUTRICIONAL POR HAS.'));
  assert.ok(!JSON.stringify(m).includes('NaN') && !JSON.stringify(Array.from(E.encaminhamentos({}, todos))).includes('NaN'));
});

test('rotina: escore da calculadora entra na linha de risco da conduta', () => {
  assert.equal(lin(E.rotina(RT({ rt: { risco: 'ALTO', riscoPct: '12.8' } })), 'risco').t, 'RISCO CARDIOVASCULAR CLASSIFICADO COMO ALTO PELO ESCORE PREVENT (SBC 2025): 12,8% EM 10 ANOS, COM BASE NOS EXAMES APRESENTADOS PELO PACIENTE.');
  assert.equal(lin(E.rotina(RT({ rt: { risco: 'ALTO', riscoPct: null } })), 'risco').t, 'RISCO CARDIOVASCULAR CLASSIFICADO COMO ALTO PELO ESCORE PREVENT (SBC 2025), COM BASE NOS EXAMES APRESENTADOS PELO PACIENTE.');
  assert.ok(!lin(E.rotina(RT({ rt: { risco: 'ALTO', riscoPct: 'x' } })), 'risco').t.includes('NaN'));
});

test('medicações de uso contínuo em linha única, separadas por |', () => {
  const t = E.montar({ go: {}, hab: { tab: {} }, exame: [], meds: [{ nome: 'metformina, cloridrato 850 mg comprimido', dose: '1', freq: '8/8 h' }, { nome: '' }, { nome: 'enalapril, maleato 20 mg comprimido', dose: '1', freq: '12/12 h' }, { nome: 'sinvastatina 20 mg comprimido', dose: '1', freq: 'à noite' }] });
  assert.ok(t.includes('MUC: METFORMINA 850 MG 1-1-1 | ENALAPRIL 20 MG 1-0-1 | SINVASTATINA 20 MG 0-0-1\n') || t.endsWith('SINVASTATINA 20 MG 0-0-1'));
});

// ---------- Pré-natal: vacinas com data, parceiro e guias (dados fictícios)
test('pré-natal: vacinas aplicadas com data e dados do parceiro', () => {
  assert.equal(E.vacinasAplicadas({ dtpa: '10/11/2026', hb1: '01/09/2026', hb2: '01/10/2026', flu: '05/05/2026' }), 'DTPA: 10/11/2026 | HEPATITE B: 1ª DOSE 01/09/2026, 2ª DOSE 01/10/2026 | INFLUENZA: 05/05/2026');
  assert.equal(E.vacinasAplicadas({ dt1: '02/08/2026', outra: 'vsr', outraData: '01/12/2026' }), 'DT: 1ª DOSE 02/08/2026 | VSR: 01/12/2026');
  assert.equal(E.vacinasAplicadas({}), ''); assert.equal(E.vacinasAplicadas(), '');
  assert.deepEqual(Array.from(E.VACS_PN).map(x => x[0]), ['dt1', 'dt2', 'dtpa', 'hb1', 'hb2', 'hb3', 'flu', 'covid']);
  const base = { modelo: 'prenatal', tipo: 'prenatal', sexo: 'f', go: {}, hab: { tab: {} }, meds: [], exame: [] };
  const t = E.montar({ ...base, pn: { ig: '23+4', vacinas: 'PENDENTES PARA IDADE', vacs: { dtpa: '10/11/2026' }, parNome: 'Fulano de Teste', parDn: '01/02/1990', parCpf: '000.000.000-00', parCns: '700000000000000', parceiro: 'Pendente pré natal do homem' } });
  assert.ok(t.includes('VACINAS: PENDENTES PARA IDADE\nVACINAS APLICADAS: DTPA: 10/11/2026'));
  assert.ok(t.includes('PARCEIRO: FULANO DE TESTE | DN: 01/02/1990 | CPF: 000.000.000-00 | CNS: 700000000000000 - PENDENTE PRÉ NATAL DO HOMEM'));
  assert.ok(E.montar({ ...base, pn: { parceiro: 'Pré natal do homem já realizado' } }).includes('PARCEIRO: PRÉ NATAL DO HOMEM JÁ REALIZADO'), 'só a situação: linha como antes');
});
test('pré-natal: textos das guias de encaminhamento', () => {
  const e = { sexo: 'f', go: { g: '2', p: '1', a: '0' }, comorb: [], pn: { ig: '23+4', metodo: 'USG', dpp: '04/04/2027', risco: 'ALTO RISCO', riscoObs: 'hipertensão crônica', altura: '160', pesoPre: '80', peso: '77', perdaPeso: true, vacinasObs: 'hepatite B', vacs: { flu: '05/05/2026' }, parNome: 'Fulano de Teste', parDn: '01/02/1990', parCns: '700000000000000' } };
  const g = Object.fromEntries(Array.from(E.encaminhamentosPn(e, { pnar: true, odonto: true, nutri: true, vacinas: true, parceiro: true })).map(x => [x.id, x.texto]));
  assert.equal(g.pnar, 'GESTANTE, G2P1A0, IG 23+4 (USG), DPP 04/04/2027.\nRISCO OBSTÉTRICO: ALTO RISCO (HIPERTENSÃO CRÔNICA).\nSOLICITO AVALIAÇÃO E ACOMPANHAMENTO NO PRÉ-NATAL DE ALTO RISCO.');
  assert.equal(g.odonto, 'GESTANTE, G2P1A0, IG 23+4 (USG), DPP 04/04/2027.\nRISCO OBSTÉTRICO: ALTO RISCO (HIPERTENSÃO CRÔNICA).\nSOLICITO AVALIAÇÃO ODONTOLÓGICA DE ROTINA DO PRÉ-NATAL.');
  assert.equal(g.nutri, 'GESTANTE, G2P1A0, IG 23+4 (USG), DPP 04/04/2027.\nIMC PRÉ-GESTACIONAL 31,3 KG/M² (OBESIDADE) | PESO ATUAL 77 KG | PERDA DE 3 KG NA GESTAÇÃO.\nSOLICITO AVALIAÇÃO E ACOMPANHAMENTO NUTRICIONAL POR OBESIDADE E PERDA DE PESO EXCESSIVA.'.replace('31,3', E.fmt(80 / 1.6 ** 2, 1)));
  assert.equal(g.vacinas, 'GESTANTE, G2P1A0, IG 23+4 (USG), DPP 04/04/2027.\nVACINAS JÁ APLICADAS: INFLUENZA: 05/05/2026.\nSOLICITO ATUALIZAÇÃO DO CALENDÁRIO VACINAL DA GESTANTE (HEPATITE B).');
  assert.equal(g.parceiro, 'PARCEIRO DE GESTANTE EM ACOMPANHAMENTO PRÉ-NATAL NA UNIDADE (IG 23+4).\nFULANO DE TESTE | DN: 01/02/1990 | CNS: 700000000000000.\nSOLICITO AGENDAMENTO DE CONSULTA MÉDICA PARA O PRÉ-NATAL DO PARCEIRO.');
  assert.equal(Array.from(E.encaminhamentosPn(e, {})).length, 0);
  const v = Array.from(E.encaminhamentosPn({}, { odonto: true, parceiro: true, nutri: true }));
  assert.equal(v[0].texto, 'GESTANTE.\nSOLICITO AVALIAÇÃO ODONTOLÓGICA DE ROTINA DO PRÉ-NATAL.'); assert.ok(!JSON.stringify(v).includes('NaN') && !JSON.stringify(v).includes('undefined'));
});

test('encaminhamentos: bloco único para colar e imprimir de uma vez', () => {
  const e = { sexo: 'f', go: { g: '2', p: '1', a: '0' }, comorb: [], pn: { ig: '23+4', metodo: 'USG', dpp: '04/04/2027', risco: 'ALTO RISCO', vacs: { flu: '05/05/2026' }, parNome: 'Fulano de Teste', parDn: '01/02/1990' } };
  const l = Array.from(E.encaminhamentosPn(e, { odonto: true, vacinas: true, parceiro: true }));
  assert.equal(E.encaminhamentosJuntos(l, ['Retorno em 30 dias, em consulta de enfermagem.']), [
    'GESTANTE, G2P1A0, IG 23+4 (USG), DPP 04/04/2027.\nRISCO OBSTÉTRICO: ALTO RISCO.',
    'RETORNO EM 30 DIAS, EM CONSULTA DE ENFERMAGEM.',
    'ODONTOLOGIA:\nSOLICITO AVALIAÇÃO ODONTOLÓGICA DE ROTINA DO PRÉ-NATAL.',
    'SALA DE VACINA:\nVACINAS JÁ APLICADAS: INFLUENZA: 05/05/2026.\nSOLICITO ATUALIZAÇÃO DO CALENDÁRIO VACINAL DA GESTANTE.',
    'PRÉ-NATAL DO PARCEIRO:\nFULANO DE TESTE | DN: 01/02/1990.\nSOLICITO AGENDAMENTO DE CONSULTA MÉDICA PARA O PRÉ-NATAL DO PARCEIRO.'].join('\n\n'));
  assert.equal(E.encaminhamentosJuntos([], ['retorno em 15 dias, em consulta de enfermagem.']), 'RETORNO EM 15 DIAS, EM CONSULTA DE ENFERMAGEM.');
  assert.equal(E.encaminhamentosJuntos([], []), ''); assert.equal(E.encaminhamentosJuntos(), '');
  const r = Array.from(E.encaminhamentos(RT({ rt: { oftalmo: 'NAO' } }), { oftalmo: true, enf: true })), j = E.encaminhamentosJuntos(r, []);
  assert.equal(j.split('PACIENTE HIPERTENSO').length - 1, 1, 'quadro clínico uma só vez'); assert.ok(j.includes('\n\nOFTALMOLOGIA:\nHBA1C 8,1%') && j.includes('\n\nENFERMAGEM (PÉS E AMPI):\nSOLICITO CONSULTA DE ENFERMAGEM'));
  assert.ok(r.every(x => x.texto.startsWith('PACIENTE HIPERTENSO')), 'guias individuais continuam completas');
});

test('texto em partes: evolução, conduta e agendamentos separados, e juntos dão o texto inteiro', () => {
  const e = { queixa: 'Retorno de rotina.', go: {}, hab: { sedentario: true, tab: {} }, meds: [], exame: [{ t: 'BEG.' }], hd: 'HAS', conduta: [{ t: '- Prescrição mantida.' }], aposConduta: [['#PTI#', '- PA < 130/80.'], ['#AGENDAMENTOS#', '- RETORNO EM 3 MESES.']] };
  const todo = E.montar({ ...e }), cl = E.montar({ ...e, parte: 'clinica' }), cd = E.montar({ ...e, parte: 'conduta' }), ag = E.montar({ ...e, parte: 'agendamentos' });
  assert.equal(cl + '\n\n' + cd + '\n\n' + ag, todo);
  assert.ok(cl.startsWith('#CONSULTA MÉDICA#\nREALIZO META 01') && cl.endsWith('HIPÓTESES DIAGNÓSTICAS:\nHAS') && !cl.includes('CONDUTA:'));
  assert.equal(cd, 'CONDUTA:\n- PRESCRIÇÃO MANTIDA.\n\n#PTI#\n- PA < 130/80.');
  assert.equal(ag, '#AGENDAMENTOS#\n- RETORNO EM 3 MESES.');
  // linha de agendamento digitada na conduta vai para o #AGENDAMENTOS# da rotina
  assert.equal(E.montar({ ...e, condutaLivre: 'retorno com resultados de exames', parte: 'agendamentos' }), '#AGENDAMENTOS#\n- RETORNO EM 3 MESES.\n- RETORNO COM RESULTADOS DE EXAMES');
  assert.equal(E.montar({ go: {}, hab: { tab: {} }, meds: [], exame: [], parte: 'conduta' }), '');
});

test('puericultura: linha de medidas e data para a calculadora', () => {
  assert.equal(E.medidasPueri({ peso: '7,85', est: '68', pc: '43,5' }), 'MEDIDAS: PESO: 7,85 KG | COMPRIMENTO/ESTATURA: 68 CM | PERÍMETRO CEFÁLICO: 43,5 CM');
  assert.equal(E.medidasPueri({ peso: '7,85' }), 'MEDIDAS: PESO: 7,85 KG'); assert.equal(E.medidasPueri({}), ''); assert.equal(E.medidasPueri({ peso: 'x' }), '');
  assert.equal(E.dataISO('05/06/2026'), '2026-06-05'); assert.equal(E.dataISO('31/02/2026'), ''); assert.equal(E.dataISO(''), '');
});

test('puericultura: caderneta em atraso gera conduta e guia da sala de vacina', () => {
  assert.equal(E.vacinaPueri(null, ''), null); assert.equal(E.vacinaPueri({ vac: 'dia' }, ''), null);
  const v = E.vacinaPueri({ vac: 'atraso', idade: '6 meses', pend: '4 MESES: PENTA (2ª DOSE)' }, '15/06/2026');
  assert.equal(v.linha.t, 'ENCAMINHO À SALA DE VACINA PARA ATUALIZAÇÃO DO CALENDÁRIO VACINAL.');
  assert.equal(v.enc.texto, 'CRIANÇA COM 6 MESES (NASCIMENTO: 15/06/2026). CADERNETA VACINAL EM ATRASO PARA A IDADE.\nVACINAS PENDENTES PARA A IDADE: 4 MESES: PENTA (2ª DOSE).\nSOLICITO ATUALIZAÇÃO DO CALENDÁRIO VACINAL CONFORME O PNI.');
  assert.ok(!E.vacinaPueri({ vac: 'atraso' }, '').enc.texto.includes('PENDENTES'));
});

test('rotina: linha de risco identifica o escore usado (PREVENT ou OMS sem laboratório)', () => {
  const l = x => Array.from(E.rotina({ comorb: ['HAS'], rt: { risco: 'ALTO', riscoPct: '11,6', ...x } }).linhas).find(y => y.id === 'risco').t;
  assert.equal(l({ riscoEscore: 'oms' }), 'RISCO CARDIOVASCULAR CLASSIFICADO COMO ALTO PELO ESCORE DA OMS/HEARTS SEM LABORATÓRIO: 11,6% EM 10 ANOS, COM BASE NOS DADOS CLÍNICOS (SEM EXAMES LABORATORIAIS).');
  assert.ok(l({ riscoEscore: 'prevent' }).includes('PELO ESCORE PREVENT (SBC 2025): 11,6% EM 10 ANOS, COM BASE NOS EXAMES'));
});

test('classificação do IMC: adulto pela OMS; pré-gestacional nas faixas do pré-natal', () => {
  const c = v => E.classeImc(v);
  assert.deepEqual([18.4, 18.5, 24.9, 25, 29.9, 30, 34.9, 35, 39.9, 40].map(c), ['BAIXO PESO', 'EUTROFIA', 'EUTROFIA', 'SOBREPESO', 'SOBREPESO', 'OBESIDADE GRAU I', 'OBESIDADE GRAU I', 'OBESIDADE GRAU II', 'OBESIDADE GRAU II', 'OBESIDADE GRAU III']);
  assert.deepEqual([18.4, 22, 27, 31].map(v => E.classeImc(v, true)), ['BAIXO PESO', 'ADEQUADO', 'SOBREPESO', 'OBESIDADE']);
  assert.equal(E.classeImc(null), '');
});

test('IMC no idoso pelo SISVAN; cintura acima do corte; insulina e obesidade com grau na guia da nutricionista', () => {
  assert.deepEqual([22, 22.1, 26.9, 27, 35].map(v => E.classeImc(v, false, 65)), ['BAIXO PESO', 'EUTROFIA', 'EUTROFIA', 'SOBREPESO', 'SOBREPESO']);
  assert.equal(E.classeImc(31.1, false, 59), 'OBESIDADE GRAU I');
  assert.equal(E.riscoCintura(79.9, 'f'), ''); assert.equal(E.riscoCintura(80, 'f'), 'RISCO CARDIOMETABÓLICO AUMENTADO'); assert.equal(E.riscoCintura(88, 'f'), 'RISCO CARDIOMETABÓLICO MUITO AUMENTADO');
  assert.equal(E.riscoCintura(93.9, 'm'), ''); assert.equal(E.riscoCintura(94, 'm'), 'RISCO CARDIOMETABÓLICO AUMENTADO'); assert.equal(E.riscoCintura(102, 'm'), 'RISCO CARDIOMETABÓLICO MUITO AUMENTADO'); assert.equal(E.riscoCintura(100, null), '');
  const g = Array.from(E.encaminhamentos(RT({ meds: [{ nome: 'insulina humana NPH 100 UI/mL suspensão injetável caneta', dose: '20/0/10', freq: '' }], rt: { idade: '52', peso: '92', altura: '172', cintura: '90', lab: { itens: {} } } }), { nutri: true }))[0].texto;
  assert.ok(g.includes('IMC 31,1 KG/M² (OBESIDADE GRAU I) | CIRCUNFERÊNCIA ABDOMINAL 90 CM.') && g.includes('\nEM USO DE INSULINA: INSULINA NPH') && g.endsWith('POR OBESIDADE GRAU I, DM2 E HAS.') && !g.includes('HIPOSSÓDICA'));
});

test('hábitos: escala de Bristol e ingesta hídrica por clique; gineco-obstétricos só com sexo feminino', () => {
  const h = o => E.montar({ go: {}, meds: [], exame: [], hab: { tab: {}, ...o } });
  assert.ok(h({ intestino: 'regular', bristol: '4' }).includes('HÁBITO INTESTINAL REGULAR (BRISTOL 4).'));
  assert.ok(h({ bristol: '2' }).includes('HÁBITO INTESTINAL (BRISTOL 2).'));
  assert.ok(!h({ bristol: '9' }).includes('BRISTOL'));
  assert.ok(h({ aguaQ: 'PREJUDICADA' }).includes('INGESTA HÍDRICA: PREJUDICADA.'));
  assert.ok(h({ agua: '2', aguaQ: 'ADEQUADA (APROX. 35 ML/KG/DIA)' }).includes('INGESTA HÍDRICA: 2 L/DIA, ADEQUADA (APROX. 35 ML/KG/DIA).'));
  assert.ok(!h({ aguaQ: 'qualquer' }).includes('INGESTA'));
  const go = { dum: '01/12/2026' };
  assert.ok(E.montar({ sexo: 'f', go, hab: { tab: {} } }).includes('ANTECEDENTES GINECO-OBSTÉTRICOS'));
  assert.ok(!E.montar({ sexo: null, go, hab: { tab: {} } }).includes('GINECO') && !E.montar({ sexo: 'm', go, hab: { tab: {} } }).includes('GINECO'));
});

test('exame físico: achados alterados trocam só o trecho normal', () => {
  const ar = 'AR: MURMÚRIO VESICULAR PRESENTE E SIMÉTRICO BILATERALMENTE, SEM RUÍDOS ADVENTÍCIOS.';
  assert.equal(E.alterarExame(ar, [], 'f'), ar);
  assert.equal(E.alterarExame(ar, ['Sibilos', 'Roncos'], 'f'), 'AR: MURMÚRIO VESICULAR PRESENTE E SIMÉTRICO BILATERALMENTE, COM SIBILOS DIFUSOS E RONCOS DIFUSOS.');
  assert.equal(E.alterarExame(ar, ['MV diminuído'], 'f'), 'AR: MURMÚRIO VESICULAR DIMINUÍDO EM ___, SEM RUÍDOS ADVENTÍCIOS.');
  assert.equal(E.alterarExame('BEG, LOTE, CORADO, HIDRATADO, EUPNEICO, AFEBRIL, GLASGOW 15.', ['Descorad{A}', 'Febril'], 'm'), 'BEG, LOTE, DESCORADO +/4+, HIDRATADO, EUPNEICO, FEBRIL, GLASGOW 15.');
  assert.equal(E.alterarExame('BEG, CORADO, HIDRATADO, ATIVO, RESPONSIVO E EUPNEICO.', ['Febril'], 'm'), 'BEG, CORADO, HIDRATADO, ATIVO, RESPONSIVO E EUPNEICO, FEBRIL.');
  assert.equal(E.alterarExame('ACV: BULHAS RÍTMICAS NORMOFONÉTICAS EM DOIS TEMPOS, SEM SOPROS.', ['Arritmia', 'Taquicardia'], 'm'), 'ACV: BULHAS ARRÍTMICAS NORMOFONÉTICAS EM DOIS TEMPOS, SEM SOPROS, TAQUICÁRDICO.');
  assert.equal(E.alterarExame('MMII: SEM EDEMA, SEM SINAIS FLOGÍSTICOS OU ALTERAÇÕES VASCULARES APARENTES.', ['Edema'], 'f'), 'MMII: EDEMA +/4+ BILATERAL, CACIFO POSITIVO, SEM SINAIS FLOGÍSTICOS OU ALTERAÇÕES VASCULARES APARENTES.');
  assert.equal(E.alterarExame('OTOSCOPIA: SEM ALTERAÇÕES.', ['Otoscopia alterada'], 'm'), 'OTOSCOPIA: MEMBRANA TIMPÂNICA HIPEREMIADA E ABAULADA À ___.');
  assert.equal(E.sistemaExame('MAMAS: FLÁCIDAS.'), null);
});

test('gineco-obstétricos: fase da menopausa e queixas climatéricas', () => {
  assert.deepEqual(Array.from(E.gineco({ fase: 'PÓS-MENOPAUSA', menopausa: '50', clim: 'Fogachos e ressecamento vaginal' })), ['MENOPAUSA: PÓS-MENOPAUSA (MENOPAUSA AOS 50 ANOS)', 'QUEIXAS CLIMATÉRICAS: FOGACHOS E RESSECAMENTO VAGINAL.']);
  assert.deepEqual(Array.from(E.gineco({ fase: 'NÃO', menopausa: '' })), ['MENOPAUSA: NÃO']);
  assert.deepEqual(Array.from(E.gineco({ menopausa: '48' })), ['MENOPAUSA: 48 ANOS']);
});

test('colpocitologia oncótica: texto só com o que foi marcado e conduta pelo resultado [K]', () => {
  assert.equal(E.ccoTexto({ data: '01/02/2026', adeq: 'SATISFATÓRIA', epi: ['ESCAMOSO', 'GLANDULAR'], benig: ['INFLAMAÇÃO'], micro: ['OUTROS BACILOS'], res: 'NEG' }),
    'COLPOCITOLOGIA ONCÓTICA (01/02/2026): AMOSTRA SATISFATÓRIA | EPITÉLIOS REPRESENTADOS: ESCAMOSO E GLANDULAR | ALTERAÇÕES CELULARES BENIGNAS: INFLAMAÇÃO | MICROBIOLOGIA: OUTROS BACILOS | NEGATIVA PARA LESÃO INTRAEPITELIAL OU MALIGNIDADE.');
  assert.equal(E.ccoTexto({ data: '', epi: [], benig: [], micro: [] }), '');
  assert.equal(E.ccoTexto({ data: '01/02/2026', epi: [], benig: [], micro: [] }), 'DATA DA ÚLTIMA COLPOCITOLOGIA ONCÓTICA: 01/02/2026');
  assert.deepEqual(Array.from(E.gineco({ ccoR: { res: 'LSIL', epi: [], benig: [], micro: [] } })), ['COLPOCITOLOGIA ONCÓTICA: LESÃO INTRAEPITELIAL DE BAIXO GRAU (LSIL), COMPREENDENDO EFEITO CITOPÁTICO PELO HPV E NEOPLASIA INTRAEPITELIAL CERVICAL GRAU I.']);
  const cd = (c) => (E.ccoConduta(c) || {}).t || null;
  assert.equal(cd({ res: 'NEG' }), null);
  assert.equal(cd({ res: 'NEG', neg: '1' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 1 ANO.');
  assert.equal(cd({ res: 'NEG', neg: '2' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 3 ANOS.');
  assert.equal(cd({ adeq: 'INSATISFATÓRIA' }), 'ORIENTO NOVA COLETA DE COLPOCITOLOGIA ONCÓTICA O MAIS BREVE POSSÍVEL.');
  // tabela municipal (INCA 2016): ASC-US <25 → 3 anos; 25-29 → 12 meses; ≥30 → 6 meses; LSIL <25 → 3 anos; ≥25 → 6 meses
  assert.equal(cd({ res: 'ASCUS' }), null);
  assert.equal(cd({ res: 'ASCUS', idade: '<25' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 3 ANOS.');
  assert.equal(cd({ res: 'ASCUS', idade: '25-29' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 12 MESES.');
  assert.equal(cd({ res: 'ASCUS', idade: '>=30' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 6 MESES.');
  assert.equal(cd({ res: 'LSIL', idade: '<25' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 3 ANOS.');
  assert.equal(cd({ res: 'LSIL', idade: '25-29' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 6 MESES.');
  assert.equal(cd({ res: 'LSIL', idade: '>=30' }), 'ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 6 MESES.');
  ['ASCH', 'AGC', 'AOI', 'HSIL', 'HSILM', 'CEI', 'AIS'].forEach((r) => assert.equal(cd({ res: r }), 'ENCAMINHO PARA COLPOSCOPIA.', r));
  assert.equal(E.ccoConduta({ res: 'HSIL' }).id, 'cco');
});

test('hábito intestinal direto: regular ou constipado com o tipo de Bristol', () => {
  const h = (x) => E.montar({ go: {}, meds: [], exame: [], hab: { tab: {}, ...x } });
  assert.ok(h({ intestino: 'Constipado', bristol: '2' }).includes('HÁBITO INTESTINAL CONSTIPADO (BRISTOL 2).'));
  assert.ok(h({ intestino: 'Constipação' }).includes('HÁBITO INTESTINAL CONSTIPADO.'));
  assert.ok(h({ intestino: 'Hábito intestinal regular' }).includes('HÁBITO INTESTINAL REGULAR.'));
});

test('puericultura: acompanhante, mora com, alimentação, desenvolvimento e medidas antes do exame', () => {
  const M = E.MODELOS.puericultura;
  const calc = 'NASCIMENTO: 10/12/2025\nIDADE: 1 ANO\nPESO: 9,80 KG | COMPRIMENTO: 75,0 CM\nCADERNETA VACINAL: EM DIA PARA A IDADE (PNI 2026)\nMARCOS DE DESENVOLVIMENTO (12 MESES): DÁ TCHAU.\nDESENVOLVIMENTO NEUROPSICOMOTOR: ADEQUADO PARA A IDADE';
  const t = E.montar({ sexo: 'm', acomp: ['GENITOR', 'AVÓ MATERNA'], moraCom: ['MÃE', 'PAI'], historia: M.historia, supl: { adtil: { st: 'uso', dose: '2 gotas ao dia' } },
    aleitamento: { tipo: 'COMPLEMENTAR', formula: 'Fórmula fictícia', qtd: '220', freq: '8/8 h', ia: { status: 'INICIADA', extra: ['OFERTA REGULAR DE ÁGUA'] } },
    pueri: calc, tituloExame: M.tituloExame, exame: M.exame.slice(-2).map(l => ({ t: E.flex(l.t, 'm') })) });
  assert.ok(t.includes('GENITOR E AVÓ MATERNA COMPARECEM COM A CRIANÇA PARA CONSULTA DE PUERICULTURA DE ROTINA.\nNEGA QUEIXAS E INTERCORRÊNCIAS DESDE A ÚLTIMA CONSULTA.\nNEGA ALERGIAS.\nMUC: AD-TIL® 2 GOTAS AO DIA\nVACINAÇÃO EM DIA PARA A FAIXA ETÁRIA.\nCADERNETA VACINAL: EM DIA'));
  assert.ok(t.includes('MORA COM MÃE E PAI.\nBOM VÍNCULO FAMILIAR E REDE DE APOIO.'));
  assert.ok(t.includes('ALIMENTAÇÃO:\nEM ALEITAMENTO COMPLEMENTAR.\nFÓRMULA: FÓRMULA FICTÍCIA, 220 ML, 8/8 H.\nINTRODUÇÃO ALIMENTAR: INICIADA. OFERTA REGULAR DE ÁGUA.'));
  const ia = t.indexOf('ALIMENTAÇÃO:'), id = t.indexOf('DESENVOLVIMENTO:\nMARCOS'), im = t.indexOf('SINAIS VITAIS E MEDIDAS:\nNASCIMENTO'), ie = t.indexOf('EXAME FÍSICO:');
  assert.ok(ia > 0 && ia < id && id < im && im < ie, 'ordem: alimentação, desenvolvimento, medidas, exame');
  assert.ok(t.includes('GENITÁLIA: ÍNTEGRA, SEM LESÕES, BOA HIGIENE. TESTÍCULOS TÓPICOS BILATERALMENTE.') && E.flex(M.exame[12].t, 'f') === 'GENITÁLIA: ÍNTEGRA, SEM LESÕES, BOA HIGIENE.');
  assert.ok(!E.montar({ sexo: 'f', pueri: '', historia: [] }).includes('ALIMENTAÇÃO:'));
});

test('retorno rápido: prazo e profissional por clique', () => {
  assert.equal(E.retornoRapido('30 DIAS', 'MÉDICA'), 'RETORNO EM 30 DIAS, EM CONSULTA MÉDICA.');
  assert.equal(E.retornoRapido('6 MESES', 'DE ENFERMAGEM'), 'RETORNO EM 6 MESES, EM CONSULTA DE ENFERMAGEM.');
  assert.equal(E.retornoRapido('1 ANO', null), 'RETORNO EM 1 ANO.');
  assert.equal(E.retornoRapido(null, 'MÉDICA'), '');
});

test('rotina HAS/DM: exame abreviado do médico e alterações sobre as abreviações', () => {
  const X = Array.from(E.MODELOS.rotina.exame).map(l => E.flex(l.t, 'f'));
  assert.deepEqual(X, ['BEG, LOTE, CHAAA, EUPNEICA, G15.', 'ORL: OROFARINGE SEM ALTERAÇÕES.', 'AR: MV + BIL, SEM RA.', 'ACV: BRNF EM 2T, SS.', 'ABD: FLÁCIDO, RHA +, INDOLOR À PALPAÇÃO SUPERFICIAL E PROFUNDA, SEM VISCEROMEGALIAS.', 'EXT: SEM EDEMA, SEM SINAIS DE TVP, TEC < 3S.']);
  assert.equal(E.alterarExame(X[0], ['Descorad{A}'], 'f'), 'BEG, LOTE, DESCORADA +/4+, HIDRATADA, ANICTÉRICA, ACIANÓTICA, AFEBRIL, EUPNEICA, G15.');
  assert.equal(E.alterarExame(X[0], ['Regular estado geral'], 'f'), 'REG, LOTE, CHAAA, EUPNEICA, G15.');
  assert.equal(E.alterarExame(X[2], ['Sibilos'], 'f'), 'AR: MV + BIL, COM SIBILOS DIFUSOS.');
  assert.equal(E.alterarExame(X[3], ['Sopro'], 'f'), 'ACV: BRNF EM 2T, SOPRO SISTÓLICO ___/6+ EM FOCO ___.');
  assert.equal(E.alterarExame(X[5], ['Empastamento'], 'f'), 'EXT: SEM EDEMA, EMPASTAMENTO DE PANTURRILHA À ___, TEC < 3S.');
  assert.equal(E.MODELOS.adulto.exame.length, 6);
  assert.notEqual(E.MODELOS.adulto.exame[0].t, E.MODELOS.rotina.exame[0].t);
});

test('rotina: campos de exames na ordem do laudo impresso da unidade', () => {
  assert.deepEqual(Array.from(E.LAB).map(l => l[0]), ['hba1c', 'cr', 'fa', 'ferro', 'glicemia', 'k', 'ist', 'b12', 'folico', 'ferritina', 'tsh', 'vitd', 'urocultura', 'urina', 'transferrina', 'na', 'ureia', 'tgo', 'tgp', 'ggt', 'ct', 'tg', 'hdl', 'ldl', 't4l', 'urico', 'hb', 'rac', 'psa']);
});
