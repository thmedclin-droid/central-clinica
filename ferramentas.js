/*
 * CADASTRO DE FERRAMENTAS — CENTRAL CLÍNICA | DR. TÚLIO CASTRO
 *
 * Para adicionar uma ferramenta: copie a pasta ferramentas/_modelo, renomeie,
 * e acrescente um bloco abaixo. O portal, a busca e a versão offline passam a
 * incluí-la automaticamente. O endereço do portal não muda.
 *
 * secao: subseção dentro da especialidade (opcional). A ordem das subseções
 *        fica em SECOES, logo abaixo; sem secao, o cartão vem antes das subseções.
 * arquivos: arquivos da pasta da ferramenta, guardados para uso sem conexão.
 * status: "disponivel"  -> cartão clicável
 *         "em-preparacao" -> cartão visível, sem link
 */
self.SECOES = { UBS: ["Evolução", "Clínica médica", "Puericultura", "Saúde da mulher"] };

self.FERRAMENTAS = [
  {
    id: "calculadora-nutrologica",
    titulo: "Calculadora nutrológica",
    descricao: "IMC, peso de referência, gasto energético, macronutrientes e hidratação.",
    especialidade: "Nutrologia",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html", "style.css", "calculator.js", "app.js"]
  },
  {
    id: "evolucao-metabolica",
    titulo: "Evolução – Saúde metabólica",
    descricao: "Monta a consulta e o retorno do consultório por cliques: anamnese, hábitos, recordatório, composição corporal, exames, necessidades nutricionais e condutas, com texto pronto para copiar.",
    especialidade: "Nutrologia",
    finalidade: "Prontuário",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "antiparasitarios-pediatricos",
    titulo: "Antiparasitários pediátricos",
    descricao: "Apoio à avaliação de parasitoses, opções terapêuticas e doses por peso.",
    especialidade: "UBS",
    secao: "Puericultura",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html", "app.js"]
  },
  {
    id: "antibioticos-pediatria",
    titulo: "Antibióticos em pediatria",
    descricao: "Sugestão de esquema por diagnóstico e cálculo de dose e volume por peso, com a fonte de cada conduta.",
    especialidade: "UBS",
    secao: "Puericultura",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "evolucao-clinica",
    titulo: "Evolução clínica",
    descricao: "Monta a evolução da APS por cliques: antecedentes, medicações da REMUME, hábitos, carga tabágica e exame físico padrão, com texto pronto para copiar.",
    especialidade: "UBS",
    secao: "Evolução",
    finalidade: "Prontuário",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "funcao-renal",
    titulo: "Função renal e medicamentos",
    descricao: "TFG estimada (CKD-EPI), categoria da doença renal e as precauções renais dos medicamentos da REMUME no guia da SMS/SP.",
    especialidade: "UBS",
    secao: "Clínica médica",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "insulinizacao-dm2",
    titulo: "Insulinização no DM2",
    descricao: "Início e titulação da NPH, segunda dose, insulina regular e correção, conforme o PCDT do Ministério da Saúde.",
    especialidade: "UBS",
    secao: "Clínica médica",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "risco-cardiovascular",
    titulo: "Risco cardiovascular (SBC)",
    descricao: "Escore PREVENT, categoria de risco e metas lipídicas pela diretriz da SBC de 2025, com valores de referência e texto para o prontuário.",
    especialidade: "UBS",
    secao: "Clínica médica",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "puericultura",
    titulo: "Puericultura",
    descricao: "Escores z da OMS com classificação nutricional, calendário vacinal do PNI 2026 e marcos do desenvolvimento, de 0 a 10 anos, com texto para o prontuário.",
    especialidade: "UBS",
    secao: "Puericultura",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "pre-natal",
    titulo: "Pré-natal de risco habitual",
    descricao: "Idade gestacional, data provável do parto, marcos com data, ganho de peso e rotina do protocolo municipal.",
    especialidade: "UBS",
    secao: "Saúde da mulher",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "anticoncepcao",
    titulo: "Anticoncepção",
    descricao: "Elegibilidade da OMS, métodos da rede municipal, prescrição e encaminhamento para DIU, SIU e implante.",
    especialidade: "UBS",
    secao: "Saúde da mulher",
    finalidade: "Fluxograma",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "terapia-hormonal-menopausa",
    titulo: "Menopausa e terapia hormonal",
    descricao: "Fluxograma de avaliação, elegibilidade, opções de tratamento e acompanhamento.",
    especialidade: "UBS",
    secao: "Saúde da mulher",
    finalidade: "Fluxograma",
    status: "disponivel",
    arquivos: ["index.html"]
  },
  {
    id: "hidratacao-esporte",
    titulo: "Hidratação no esporte",
    descricao: "Teste de sudorese, plano de hidratação e sódio por prova e folha de orientação para impressão.",
    especialidade: "Nutrologia",
    finalidade: "Calculadora",
    status: "disponivel",
    arquivos: ["index.html"]
  }
];
