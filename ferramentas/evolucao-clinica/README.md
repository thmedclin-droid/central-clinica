# Evolução clínica

Monta a evolução de consulta da APS por cliques e campos curtos e entrega o texto em maiúsculas, pronto para copiar e colar no prontuário. Página única (`index.html`), sem servidor; nada é salvo nem enviado.

## Estrutura do texto

1. `#CONSULTA MÉDICA#` ou `#DEMANDA LIVRE#`, seguido de `REALIZO META 01` (sempre); no pré-natal, `#CONSULTA PRÉ NATAL#` e `#REALIZADO META 01#`
2. No pré-natal, os dados obrigatórios (ver abaixo)
3. Queixa e história (texto livre; no modelo de puericultura, frases clicáveis)
4. Antecedentes patológicos, medicações de uso contínuo, alergia e antecedentes gineco-obstétricos
5. Hábitos, sono, intestino, tabagismo, etilismo, drogas e ingesta hídrica
6. Exame físico e, em seguida, os resultados inseridos pelas calculadoras
7. Hipóteses diagnósticas: não entram na página (são preenchidas direto no prontuário eletrônico)
8. Conduta; na puericultura, também retorno e grupo educativo

Seções sem preenchimento não aparecem no texto.

## Regras

- **Modelos:** Rotina HAS/DM (a tela abre nele, com a calculadora de risco), Puericultura, Puerpério, Pré-natal e Saúde mental. O modelo Adulto saiu da tela a pedido do médico: o adulto é atendido pela Rotina HAS/DM. Os textos de exame, história, conduta e grupos educativos são os fornecidos pelo médico, transcritos sem alteração de conteúdo.
- **Exame físico e conduta do modelo:** cada linha só entra se for marcada; pode ser editada, e editar marca a linha. No modelo de saúde mental, as frases do exame psíquico marcadas formam um parágrafo.
- **Concordância:** o sexo informado ajusta as terminações dos textos-padrão (corada/corado, encaminhado/encaminhada). Sem sexo informado, vale a redação original do modelo.
- **Gineco-obstétricos:** DUM, menarca, sexarca, última colpocitologia oncótica, método anticonceptivo, G P C A, menopausa, última mamografia e queixas vaginais; ocultos para sexo masculino.
- **Medicações:** nome com sugestão a partir da REMUME de São Paulo (setembro de 2026), dose e intervalo; aceita texto livre.
- **Carga tabágica:** (cigarros por dia ÷ 20) × anos de tabagismo, em maços-ano.

## Pré-natal

O modelo de pré-natal segue a evolução fornecida pelo médico, cujos itens são conferidos pela comissão de prontuários: 1ª USG, IG, DUM, DPP, risco obstétrico, vacinas, sífilis (nega tratamento ou em tratamento, com as datas das doses e a situação do parceiro), acompanhamento PNAR, antecedentes gineco-obstétricos (G P C A), antecedentes patológicos pessoais, medicações de uso contínuo, consulta odontologia, consulta nutricionista, parceiro e exame físico. A tela lista os itens ainda sem registro; a lista não entra no texto.

### IG de hoje, DPP e peso (calculados no bloco de dados)

- IG pela 1ª USG = IG no exame + dias entre a data da USG e a data da consulta. IG pela DUM = dias entre a DUM e a data da consulta.
- DPP = início da gestação + 280 dias (mesma conta da calculadora de pré-natal).
- Com USG e DUM preenchidas, vale a USG; o botão DUM troca a base. O que o médico digitar em "IG hoje" ou "DPP" prevalece; apagar o campo volta ao valor calculado.
- A data da consulta vem preenchida com a data do computador e é editável. IG fora de 0 a 43 semanas não é calculada (aviso na tela).
- IMC pré-gestacional = peso pré-gestacional ÷ altura², classificado nas faixas da calculadora de pré-natal (baixo peso, adequado, sobrepeso, obesidade); ganho = peso atual − peso pré-gestacional. IMC ≥ 30 inclui o encaminhamento à nutricionista (regra do médico).

### Conduta do pré-natal

- As dez orientações do médico já vêm marcadas; ele desmarca o que não se aplicar. Redação transcrita, com duas correções de português ("ORIENTO A PRÁTICA", "LÍQUIDO").
- Linhas geradas pelos campos: retorno pela IG com a enfermagem; suplementos marcados como em uso (sulfato ferroso 40 mg e ácido fólico 0,2 mg/mL, apresentações da REMUME, com as 40 gotas informadas pelo médico; cálcio 500 mg 2 cp e ácido acetilsalicílico 100 mg 1 cp ao dia, doses informadas pelo médico, ambos desmarcados por padrão); encaminhamento odontológico quando não há consulta registrada; nutricionista; vacinas; método após o parto; orientação do parceiro quando o pré-natal do homem está pendente; maternidade de referência (padrão informado pelo médico, editável); plano de parto.
- A ordem do texto é fixa: acompanhamento e retorno, suplementos, orientações, encaminhamentos, sinais de alerta e maternidade, plano de parto, texto livre e fecho.

### Conduta automática e lembretes

- **Retorno:** pela IG informada, segue a periodicidade do protocolo da SMS/SP (mensal até a 28ª semana, quinzenal até a 36ª, semanal até a 41ª), traduzida em 30, 15 e 7 dias, sempre "EM CONSULTA DE ENFERMAGEM" (consultas intercaladas com o médico). Com 41 semanas ou mais não há retorno: a tela lembra o encaminhamento à maternidade.
- **Odontologia:** sem consulta registrada (campo vazio ou "Pendente"), entra "ENCAMINHO PARA ODONTOLOGIA."
- **Nutricionista:** com obesidade (botão, comorbidade ou IMC pré-gestacional ≥ 30 vindo da calculadora) ou "Perda de peso excessiva" marcada, entra "ENCAMINHO PARA NUTRICIONISTA." A perda de peso não tem ponto de corte definido: se a calculadora indicar perda, a tela avisa e a marcação é do médico.
- **Vacinas:** com "Pendentes", entra "ENCAMINHO PARA ATUALIZAÇÃO DO CALENDÁRIO VACINAL."; a tela mostra os lembretes do protocolo para a IG (janela da dTpa, hepatite B, influenza, covid-19).
- As linhas automáticas entram no texto sem clique e podem ser desmarcadas. Os lembretes aparecem só na tela.

### Exames e ultrassonografias

- **Grade por trimestre:** exames da rotina do protocolo da SMS/SP (1º trimestre: tipagem e Rh, Coombs indireto, hemograma, sífilis, HIV, glicemia de jejum, urina I, urocultura, hepatites B e C, HTLV, toxoplasmose, TSH e eletroforese de hemoglobina; 2º: sífilis, HIV, urina I, urocultura, toxoplasmose, TOTG; 3º: sífilis, HIV, urina I, urocultura, toxoplasmose, estreptococo B), cada um com resultado e uma data por trimestre.
- **Ultrassonografias:** tipo, data, IG e laudo resumido, em quantas linhas forem necessárias.
- Só entra no texto o que foi registrado, depois do exame físico. A tela lembra os exames de rotina ainda sem registro até o trimestre da IG informada; os pedidos apenas em situações específicas (Coombs, TSH, eletroforese, toxoplasmose de repetição) ficam fora do lembrete.
- É apenas registro: não há interpretação automática dos resultados (as classificações estão na calculadora de pré-natal).

## Calculadoras dentro da evolução

Os botões de risco cardiovascular, puericultura, pré-natal e função renal abrem a calculadora correspondente em um quadro na própria página (`#evolucao` no endereço). O botão "Inserir na evolução" da calculadora envia o texto do resultado à evolução por mensagem entre as duas páginas; nada é gravado nem transmitido pela rede. A evolução só aceita mensagem vinda do próprio quadro e, fora do uso por arquivo local, da mesma origem. As fórmulas não são duplicadas: valem as da calculadora. A calculadora de pré-natal também preenche IG, DUM, DPP e 1ª USG, se estiverem em branco.

## Decisões de implementação

- Comorbidades iniciais: HAS, DM2, DM2 insulino-dependente, hipotireoidismo, dislipidemia, obesidade, DPOC, depressão e ansiedade, mais um campo "Outras".
- Os atalhos de sono, intestino, etilismo, drogas e atividade apenas preenchem o campo, que continua editável.
- O modelo de saúde mental traz achados alterados (autocuidado prejudicado, humor deprimido), como no texto fornecido; a tela avisa para ajustar ao caso.
- A lista da REMUME é usada só como lista de nomes e apresentações, sem informação de disponibilidade.
- A anamnese do pré-natal tem 16 frases clicáveis: as do modelo do médico, com a frase de sinais de alerta sem o termo genérico "perdas vaginais" (cada perda é citada pelo nome), e as frases complementares aprovadas por ele. As duas frases de movimentação fetal são alternativas.
- No modelo de pré-natal ficaram só as frases gerais da história; achados do caso entram no campo de queixa. "REFERE PERCEPÇÃO DE MOVIMENTAÇÃO FETAL PRESENTE" recebeu ponto final.
- Na puericultura, a frase fixa de aleitamento deu lugar a uma escolha (materno exclusivo, materno predominante, materno, complementar, misto, artificial ou desmamada) e a uma linha de fórmula com tipo, quantidade e frequência.
- Suplementação na puericultura: AD-TIL®, sulfato ferroso e soro fisiológico nasal são marcados como "em uso" ou "não usa"; a frase da história e as linhas de conduta ("ORIENTO MANTER…", "PRESCREVO…", "SUSPENDO…") são montadas a partir disso. Item sem marcação não é mencionado. O esquema do sulfato ferroso é a regra informada pelo médico: 12 gotas ao dia dos 6 aos 9 meses, pausa dos 9 aos 12, 12 gotas dos 12 aos 15 e suspensão depois; a tela lembra a fase quando a calculadora de puericultura informa a idade. Não há cálculo de dose. O esquema coincide com a atualização de 2026 da SBP (Diretrizes nº 32, 17/03/2026) e com o Programa Nacional de Suplementação de Ferro: 10 a 12,5 mg/dia de ferro elementar em dois ciclos de três meses, aos 6 e aos 12 meses, para lactente a termo e com peso adequado; prematuros e baixo peso ao nascer têm esquema próprio, não automatizado aqui.
- Introdução alimentar (6 meses ou mais): não iniciada ou iniciada; neste caso, início, método, consistência, grupos oferecidos, refeições por dia, o que recebe (açúcar, sal adicionado, ultraprocessados, sucos, mel, leite de vaca) e observações. É só registro, sem recomendação automática. Se a calculadora de puericultura inserida indicar 6 meses ou mais e o item estiver em branco, a tela lembra.
- Ao escolher o modelo de puericultura, a calculadora correspondente abre sozinha no cartão de calculadoras, que fica depois do exame físico; nos demais modelos, inclusive o pré-natal, as calculadoras ficam nos botões (no pré-natal, IG, DPP e peso são calculados no bloco de dados).

## Testes

```
node --test testes/evolucao-clinica.teste.js
node testes/evolucao-clinica-navegador.teste.js
```

## Fontes

- Modelos de evolução do próprio médico (UBS São Jorge).
- Secretaria Municipal da Saúde de São Paulo. Relação Municipal de Medicamentos (REMUME) – itens entregues à população. Setembro de 2026.

## Rotina HAS/DM

Modelo próprio para a consulta de rotina do hipertenso e do diabético, separado da demanda livre.

- **Sinais vitais e medidas:** PA, peso, altura, IMC (calculado, com classificação da OMS: baixo peso, eutrofia, sobrepeso, obesidade graus I, II e III) e circunferência abdominal. A tela avisa o que falta quando HAS ou DM2 está marcado.
- **Avaliação oftalmológica:** regra do médico, anual para hipertensos e diabéticos. "Não passou" ou data há mais de 1 ano incluem o encaminhamento na conduta.
- **Exames laboratoriais:** campos na ordem do laudo impresso do laboratório da unidade (HbA1c, creatinina, fosfatase alcalina, ferro, glicemia, potássio, saturação da transferrina, B12, ácido fólico, ferritina, TSH, vitamina D, urocultura, urina I, transferrina, sódio, ureia, TGO, TGP, GGT, colesterol total, triglicerídeos, HDL, LDL, T4 livre), depois ácido úrico, hemoglobina, microalbuminúria e PSA. Na tela, ficam em colunas lidas de cima para baixo, e o Tab segue essa ordem; o texto sai na mesma ordem. Só o preenchido entra no texto; não há interpretação automática.
- **TFGe:** CKD-EPI 2021, mesma equação da calculadora de função renal (um teste compara as duas).
- **METS-VF:** `4,466 + 0,011 × (ln METS-IR)³ + 3,239 × (ln RCE)³ + 0,319 × sexo + 0,594 × ln(idade)`, com sexo = 1 para homem e 0 para mulher; `METS-IR = ln(2 × glicemia + triglicerídeos) × IMC ÷ ln(HDL)` (mg/dL, kg/m²); RCE = cintura ÷ altura. Fonte: Bello-Chavolla OY, et al. Clin Nutr. 2020;39(5):1613-21. A equação foi conferida em dois artigos de acesso aberto que a reproduzem (PMC9762045 e PMC10395081); o original não foi lido na íntegra, por isso a tela mostra só o valor, sem ponto de corte.
- **Calculadoras:** risco cardiovascular e função renal abrem já com os dados digitados (idade, PA, colesterol, HDL, LDL, TFGe, peso, altura, cintura, diabetes, tabagismo; creatinina). Os valores seguem pelo endereço do quadro, dentro da própria página, sem rede e sem armazenamento.
- **Categoria de risco:** vem da calculadora (escore PREVENT, SBC 2025) ou é marcada à mão. Define a meta de LDL (baixo < 115, intermediário < 100, alto < 70, muito alto < 50 mg/dL, como na calculadora) e o retorno (regra do médico: baixo 6 meses, intermediário 3 meses, alto 1 mês; muito alto também 1 mês).
- **Conduta:** orientações do médico já marcadas; dieta, perda ponderal, HbA1c, cuidado dos pés e AMPI (≥ 60 anos) entram conforme DM, IMC e idade. O texto sai em quatro blocos: conduta, `#PTI#`, fecho e `#AGENDAMENTOS#`.

## Medicações em forma curta

Em todos os modelos, cada medicação sai em uma linha curta: nome sem sal nem forma farmacêutica, concentração e posologia no esquema manhã-tarde-noite usado pelo médico.

| Intervalo digitado | Saída (dose 1) |
|---|---|
| 8/8 h | `1-1-1` |
| 12/12 h | `1-0-1` |
| manhã | `1-0-0` |
| tarde ou almoço | `0-1-0` |
| noite ou ao deitar | `0-0-1` |

As medicações saem em uma linha contínua, separadas por ` | `: `MUC: METFORMINA 850 MG 1-1-1 | ENALAPRIL 20 MG 1-0-1`. O esquema também pode ser digitado direto no campo da dose. Outros intervalos (6/6 h, em jejum, 1x/semana, se necessário) saem por extenso, como `OMEPRAZOL 20 MG 01 CÁPS EM JEJUM`. Insulinas saem como `INSULINA NPH 32-6-18 UI`; fitoterápicos, pelo nome popular.

## Perfil da HbA1c, DM2 compensado ou descompensado e encaminhamentos

- **Meta de HbA1c por perfil** (Quadro 6 do PCDT de DM2, a mesma da calculadora de insulinização): adulto < 7,0%; idoso saudável < 7,5%; idoso comprometido < 8,0%; idoso muito comprometido sem meta numérica. O perfil começa em "Adulto" e define a linha da HbA1c no `#PTI#`.
- **DM2 compensado ou descompensado:** HbA1c abaixo da meta do perfil = compensado; igual ou acima = descompensado. Sem HbA1c, ou no perfil sem meta numérica, a linha não aparece.
- **Encaminhamentos:** seção própria no fim da página, com um texto por guia (oftalmologia, nutricionista, enfermagem para pés e AMPI, farmacêutica) e um botão de copiar para cada. Os textos usam os dados já preenchidos, não entram na evolução e podem ser editados.
- **Farmacêutica:** só quando um motivo é marcado (polifarmácia, dúvidas ou dificuldade no uso); a guia lista as medicações em uso.

## Hábitos

A atividade física aceita mais de uma opção: cada clique acrescenta ou tira a atividade da lista (ex.: `MUSCULAÇÃO E CORRIDA, INTENSIDADE MODERADA, 3X/SEMANA`).

## Pré-natal: vacinas com data, parceiro e encaminhamentos

- **Vacinas aplicadas:** lista com um campo de data por dose (dT 1ª e 2ª, dTpa, hepatite B 1ª a 3ª, influenza, covid-19, as citadas no protocolo da SMS/SP) e uma linha livre para outra vacina. Só o preenchido entra no texto, em `VACINAS APLICADAS: ...`.
- **Parceiro (pré-natal do homem):** nome, data de nascimento, CPF e cartão SUS, além da situação. Os dados saem na linha `PARCEIRO:` e na guia do pré-natal do parceiro. Como todo o resto da página, não são gravados nem enviados.
- **Encaminhamentos:** mesma seção da Rotina HAS/DM, com uma guia para cada item presente na conduta: odontologia, nutricionista (obesidade ou perda de peso excessiva), sala de vacina (vacinas pendentes) e pré-natal do parceiro (pendente). A guia do pré-natal de alto risco aparece com "Alto risco" marcado e o campo de acompanhamento PNAR em branco.
- **Todos juntos:** a primeira caixa da seção reúne o quadro clínico (uma só vez), o retorno e todas as guias em um texto único, com um botão de copiar, para colar em um campo do prontuário e imprimir de uma vez. No pré-natal, só a nutricionista (agenda externa) fica em guia separada, fora do texto único. Na Rotina HAS/DM, o texto único traz todas as guias e as caixas por guia continuam logo abaixo.

## Rotina HAS/DM: texto em partes

Em todos os modelos o texto sai em dois campos separados, cada um com o seu botão de copiar: **evolução** (do cabeçalho até exame físico, exames e calculadoras) e **conduta, orientações e agendamentos** (conduta, orientações, retorno e grupos educativos). Na Rotina HAS/DM o texto sai em campos separados, cada um com o seu botão de copiar: **evolução** (cabeçalho, queixa, antecedentes, hábitos, exames, sinais vitais, exame físico e calculadoras), **conduta** (conduta, `#PTI#`, fecho e `#AGENDAMENTOS#`) e **encaminhamentos**. Nos outros modelos o texto continua único.

## Puericultura: medidas e calculadora

- O modelo de puericultura não mostra nem escreve os blocos de antecedentes e hábitos usados na clínica de adultos.
- A calculadora de puericultura ocupa o lugar de "Sinais vitais e medidas", antes do exame físico: datas, peso, comprimento ou estatura e perímetro cefálico são preenchidos direto nela, que calcula os escores z e mostra as vacinas e os marcos da idade. Não há mais um bloco de medidas separado na evolução.
- O sexo marcado na evolução segue para a calculadora. O texto recebe as medidas quando se usa "Inserir na evolução"; a data de nascimento usada na guia da sala de vacina também vem da calculadora.

## Puericultura: sala de vacina

Quando a calculadora de puericultura é inserida com a caderneta "Em atraso", a evolução acrescenta a linha de conduta "ENCAMINHO À SALA DE VACINA PARA ATUALIZAÇÃO DO CALENDÁRIO VACINAL." e mostra, na seção de encaminhamentos, a guia "Sala de vacina" com a idade, o nascimento e as vacinas marcadas como pendentes. Desmarcar a linha na conduta retira também a guia.

## Rotina HAS/DM: resultado do risco cardiovascular

O texto da calculadora de risco fica na caixa separada "Risco cardiovascular", fora da evolução e da conduta. A linha de risco das orientações cita o escore usado: PREVENT (com exames) ou OMS/HEARTS sem laboratório (sem exames).

As orientações do puerpério, do pré-natal e da puericultura estão em primeira pessoa (oriento, reforço, encaminho, incentivo).

## Hábitos e antecedentes gineco-obstétricos

- Os antecedentes gineco-obstétricos só aparecem (na tela e no texto) com o sexo feminino marcado.
- Intestino: além do texto livre, a escala de Bristol (tipos 1 a 7, Lewis e Heaton, 1997) por clique: "FEZES TIPO N DA ESCALA DE BRISTOL."
- Ingesta hídrica: além dos litros por dia, clique rápido "ADEQUADA (APROX. 35 ML/KG/DIA)" (referência do médico) ou "PREJUDICADA".

## IMC e circunferência abdominal

- IMC classificado pela OMS no adulto e pelas faixas do SISVAN a partir de 60 anos (≤ 22 baixo peso; > 22 e < 27 eutrofia; ≥ 27 sobrepeso).
- Circunferência abdominal acima do ponto de corte do PCDT de Sobrepeso e Obesidade (mulher 80/88 cm; homem 94/102 cm): "RISCO CARDIOMETABÓLICO AUMENTADO" ou "MUITO AUMENTADO".
- Guia da nutricionista: motivo com a classificação do IMC (obesidade com o grau, sobrepeso ou baixo peso) e as comorbidades; insulinas em uso numa linha própria.

## Hábitos por clique

- Cada hábito fica em uma linha, um abaixo do outro. O botão marcado fica em laranja; um segundo clique desmarca.
- Frequência da atividade: 1x a 7x por semana.
- Sono: preservado, insônia, reparador, não reparador. Pode marcar mais de uma; as opostas (preservado/insônia, reparador/não reparador) se excluem.
- Intestino: regular, constipação, diarreia, além da escala de Bristol.
- Ingesta hídrica: 1 a 3,5 L/dia, além de adequada ou prejudicada.
- Tabagismo: cigarros por dia em maços (½, 1, 1½, 2 e 3 maços = 10, 20, 30, 40 e 60 cigarros), anos e tempo de cessação. O texto traz os maços quando o número de cigarros é múltiplo de 10: "20 CIGARROS/DIA (1 MAÇO)".
- Etilismo: nega, social, etilista, ex-etilista. Drogas: nega, maconha, cocaína, crack (mais de uma; "nega" tira as demais).
- Os campos de digitação continuam para o que não estiver nas opções.

## Exame físico com achados alterados

- "Marcar todas" continua trazendo o exame normal de cada modelo, sem mudança.
- Abaixo de cada linha com sistema reconhecido (estado geral, ORL, oroscopia, otoscopia, AR/AP, ACV, abdome, MMII/extremidades) há botões "Alterado". O clique troca só o trecho normal da linha pelo achado; o segundo clique volta ao normal. Vários achados se juntam na mesma linha.
- "___" fica no texto para completar lado, foco ou intensidade: nada é presumido.
- Frases aprovadas pelo médico: REG; DESCORADA +/4+; DESIDRATADA +/4+; FEBRIL; TAQUIPNEICA; OROFARINGE HIPEREMIADA; EXSUDATO AMIGDALIANO; HIPERTROFIA AMIGDALIANA; OTOSCOPIA: MEMBRANA TIMPÂNICA HIPEREMIADA E ABAULADA À ___; SIBILOS DIFUSOS; RONCOS DIFUSOS; CREPITAÇÕES EM BASE ___; MURMÚRIO VESICULAR DIMINUÍDO EM ___; SOPRO SISTÓLICO ___/6+ EM FOCO ___; TAQUICÁRDICO(A); RITMO IRREGULAR; DOLOROSO À PALPAÇÃO EM ___; GLOBOSO; DESCOMPRESSÃO BRUSCA POSITIVA; GIORDANO POSITIVO À ___; EDEMA +/4+ BILATERAL, CACIFO POSITIVO; VARIZES; EMPASTAMENTO DE PANTURRILHA À ___.

## Alergias por clique

Dipirona, AAS, penicilina/amoxicilina, sulfa, AINE, iodo/contraste e látex, além de "Nega". Pode marcar mais de uma; "Nega" limpa as marcadas.

## Insulinização e terapia hormonal a partir da evolução

- Marcar "DM2 INSULINO-DEPENDENTE" nas comorbidades abre a calculadora de insulinização (na Rotina HAS/DM, idade e peso seguem para ela). O botão "Inserir na evolução" da calculadora leva perfil, metas, HbA1c, doses de NPH/regular, titulação e nova dose, tudo pelas regras da própria calculadora (PCDT DM2).
- Nos gineco-obstétricos, a menopausa tem as opções não, perimenopausa e pós-menopausa, com a idade da menopausa, e há a linha de queixas climatéricas (fogachos, ressecamento vaginal, dispareunia, insônia, alteração de humor).
- Sexo feminino + perimenopausa ou pós-menopausa + ao menos uma queixa climatérica abre o fluxograma de TRH uma vez. Fase e indicação (fogachos, sintomas vaginais ou ambos) seguem para ele e são atualizadas enquanto estiver aberto. Na Rotina HAS/DM, os anos desde a menopausa saem da idade atual menos a idade da menopausa.
- O texto inserido traz o perfil decidido e o modelo de prescrição do fluxograma, como escolhido pelo médico. Esses modelos são do consultório e não seguem a REMUME. "µg" é escrito como "MCG", porque o "µ" em maiúscula se confunde com "M".


## Risco cardiovascular na Rotina HAS/DM

- A calculadora de risco cardiovascular abre sozinha dentro de "Sinais vitais e medidas". Sinais vitais, exames, DM2 e tabagismo digitados na evolução seguem para ela e são atualizados enquanto estiver aberta; o resultado entra sozinho, sem clicar em "Inserir na evolução".
- O bloco da calculadora (classificação, critério, metas e parâmetros preenchidos) fica só na caixa "Risco cardiovascular", separada, para copiar à parte. Na conduta fica apenas a linha do risco cardiovascular.

## Motivo rápido na queixa

Abaixo do campo de queixa: "Retorna em consulta para resultados de exames", "Comparece para renovação de receitas", "Comparece para solicitação de exames de rotina", "Retorna com contrarreferência de especialista", "Comparece para solicitação de relatório médico", "Comparece para acompanhamento de doença crônica" e "Nega queixas no momento". Cada clique põe ou tira a frase em uma linha própria da queixa; o que foi digitado à mão continua.

## Colpocitologia oncótica (antecedentes ginecológicos) [K]

O campo livre "Última colpocitologia oncótica" virou um bloco com opções: data da coleta, adequabilidade, epitélios, alterações benignas, microbiologia e resultado. Só entra no texto o que foi marcado, numa linha dos antecedentes gineco-obstétricos. O material e o método não entram (pedido do médico).

A conduta inicial vai para a lista automática da conduta, desmarcável:

| Resultado | Conduta |
|---|---|
| Negativa | rastreamento a cada 3 anos, após 2 exames negativos com intervalo anual (opção "1º negativo": repetir em 1 ano) |
| Amostra insatisfatória, sem resultado | nova coleta o mais breve possível, corrigindo o motivo |
| ASC-US (células escamosas atípicas de significado indeterminado, possivelmente não neoplásicas) | < 25 anos: 3 anos · 25 a 29 anos: 12 meses · ≥ 30 anos: 6 meses |
| LSIL (lesão intraepitelial de baixo grau) | < 25 anos: 3 anos · ≥ 25 anos: 6 meses |
| ASC-H, AGC, AOI, HSIL, HSIL não excluindo microinvasão, carcinoma escamoso invasor, AIS ou adenocarcinoma | encaminho para colposcopia |

Fonte: quadro de conduta inicial do Protocolo de Enfermagem da SMS-SP, Saúde da Mulher (dez/2024), que reproduz as Diretrizes do INCA de 2016. A Parte II das Diretrizes do Ministério da Saúde (Portaria Conjunta nº 105, de 20/10/2026) manda seguir o seguimento citológico de 2016 enquanto o teste de DNA-HPV não estiver implantado. A frase da amostra insatisfatória vem da Parte II (declaração de boas práticas); o protocolo municipal não traz prazo. Achados benignos e microbiologia são só registrados, sem conduta automática.

## Método anticonceptivo e a ferramenta Anticoncepção

No campo "Método anticonceptivo" (antecedentes gineco-obstétricos) há dois botões: "Nenhum" e "Deseja iniciar". "Deseja iniciar" escreve "DESEJA INICIAR MÉTODO CONTRACEPTIVO" nos antecedentes e abre a Anticoncepção no quadro das calculadoras (também disponível pelo botão "Anticoncepção").

Na Anticoncepção, "Inserir na evolução" (ao lado de "Copiar evolução") manda o texto de evolução do método escolhido para a parte da conduta, como um bloco próprio. Para DIU, SIU e implante, a guia de encaminhamento entra em "Encaminhamentos", na caixa "Anticoncepção (inserção)". A prescrição (receita) continua só na Anticoncepção, para copiar ou imprimir.

O resultado fica só nos antecedentes, por extenso e com a sigla entre parênteses, para quem lê o prontuário (enfermagem) entender sem consultar a nomenclatura. A conduta é direta e não repete o resultado: "ORIENTO CONTROLE COLPOCITOLOGIA ONCÓTICA EM 6 MESES.", "ENCAMINHO PARA COLPOSCOPIA.". Com resultado negativo, a conduta só aparece depois de marcar 1º negativo (1 ano) ou 2 negativos anuais (3 anos). Nos botões da tela, a sigla vem seguida de um resumo do significado.

## Puericultura: estrutura da evolução

O texto de puericultura segue a ordem do modelo do médico:

1. **História:** quem acompanha (botões: genitora, genitor, avós, responsável legal), queixas e intercorrências, alergias, MUC dos suplementos, vacinação (com a situação da caderneta vinda da calculadora), hábitos fisiológicos, sono, higiene oral, telas, com quem mora (botões) e vínculo familiar. As frases são marcadas uma a uma.
2. **ALIMENTAÇÃO:** aleitamento, fórmula e introdução alimentar, com os botões "Da família, boa aceitação" e "Oferta regular de água".
3. **DESENVOLVIMENTO:** marcos, ausentes, sinais de alerta e classificação, vindos da calculadora de puericultura.
4. **SINAIS VITAIS E MEDIDAS:** nascimento, idade, medidas e escores z da calculadora.
5. **EXAME FÍSICO:** com pele, fontanela anterior, olhos (reflexo vermelho e alinhamento) e neurológico. No sexo masculino, a genitália inclui "TESTÍCULOS TÓPICOS BILATERALMENTE".

Os suplementos entram como "MUC: AD-TIL® 2 GOTAS AO DIA | SULFATO FERROSO 12 GOTAS AO DIA".

## Retorno rápido

Na conduta, os botões de prazo (20, 30, 60 e 90 dias, 6 meses, 1 ano) e de profissional (consulta médica ou de enfermagem) montam "RETORNO EM 30 DIAS, EM CONSULTA MÉDICA.". A linha vai para a caixa de agendamentos e substitui o retorno automático do modelo (pré-natal, rotina HAS/DM). Desmarcar o prazo volta o retorno automático.

## Puerpério: frases de troca no exame

Cada linha do exame puerperal tem os botões "Trocar por:" com as variações mais frequentes, enviadas pelo médico. O clique troca a frase inteira e marca a linha; um novo clique volta à frase normal. Os espaços "___" (local da fissura, cruzes do edema) ficam para completar. A linha de períneo serve para o parto vaginal, e a da ferida operatória para a cesárea: marque só a que se aplica. Na ferida operatória, "Com pontos" registra os pontos no exame e já coloca na conduta "AUTORIZO RETIRADA DE PONTOS DA FERIDA OPERATÓRIA E ENCAMINHO À SALA DE CURATIVO.", com a guia da sala de curativo (as duas saem se a linha for desmarcada na conduta automática).

## Rotina HAS/DM: exame físico abreviado

A Rotina HAS/DM usa o exame abreviado do médico (BEG, LOTE, CHAAA, EUPNEIC{A}, G15; ORL; AR: MV + BIL, SEM RA; ACV: BRNF EM 2T, SS; ABD; EXT). Os botões "Alterado:" também funcionam sobre as abreviações: descorado, desidratado ou febril abrem o CHAAA por extenso só para trocar o achado; sibilos e roncos substituem "SEM RA"; sopro substitui "SS"; arritmia troca "BRNF"; empastamento troca "SEM SINAIS DE TVP". As outras consultas continuam com o exame por extenso.
