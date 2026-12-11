/*
 * CADASTRO DE FERRAMENTAS — CENTRAL CLÍNICA | DR. TÚLIO CASTRO
 *
 * Para adicionar uma ferramenta: copie a pasta ferramentas/_modelo, renomeie,
 * e acrescente um bloco abaixo. O portal, a busca e a versão offline passam a
 * incluí-la automaticamente. O endereço do portal não muda.
 *
 * status: "disponivel"  -> cartão clicável
 *         "em-preparacao" -> cartão visível, sem link
 */
self.FERRAMENTAS = [
  {
    id: "calculadora-nutrologica",
    titulo: "Calculadora nutrológica",
    descricao: "Cálculos nutrológicos de apoio à consulta.",
    especialidade: "Nutrologia",
    finalidade: "Calculadora",
    status: "em-preparacao"
  },
  {
    id: "antiparasitarios-pediatricos",
    titulo: "Antiparasitários pediátricos",
    descricao: "Cálculo de doses de antiparasitários em pediatria.",
    especialidade: "Pediatria",
    finalidade: "Calculadora",
    status: "em-preparacao"
  },
  {
    id: "terapia-hormonal-menopausa",
    titulo: "Terapia hormonal na menopausa",
    descricao: "Fluxograma de decisão para terapia hormonal no climatério.",
    especialidade: "Saúde da Mulher",
    finalidade: "Fluxograma",
    status: "em-preparacao"
  }
];
