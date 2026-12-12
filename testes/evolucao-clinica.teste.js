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
  assert.deepEqual([M.puericultura.historia.length, M.puericultura.exame.length, M.puericultura.conduta.length, M.puericultura.grupos.length], [6, 10, 8, 5]);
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
  const t = E.montar({ sexo: 'f', historia: M.historia.slice(0, 1), tituloExame: M.tituloExame, exame: [], tituloConduta: M.tituloConduta, conduta: M.conduta.slice(2, 3), retorno: M.retorno, grupo: M.grupos[0] });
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
