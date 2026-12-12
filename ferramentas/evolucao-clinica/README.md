# Evolução clínica

Monta a evolução de consulta da APS por cliques e campos curtos e entrega o texto em maiúsculas, pronto para copiar e colar no prontuário. Página única (`index.html`), sem servidor; nada é salvo nem enviado.

## Estrutura do texto

1. `#CONSULTA MÉDICA#` ou `#DEMANDA LIVRE#`
2. `REALIZO META 01` (sempre)
3. Queixa e história (texto livre; no modelo de puericultura, frases clicáveis)
4. Antecedentes patológicos, medicações de uso contínuo, alergia e antecedentes gineco-obstétricos
5. Hábitos, sono, intestino, tabagismo, etilismo, drogas e ingesta hídrica
6. Exame físico
7. Hipóteses diagnósticas
8. Conduta; na puericultura, também retorno e grupo educativo

Seções sem preenchimento não aparecem no texto.

## Regras

- **Modelos:** Adulto, Puericultura, Puerpério e Saúde mental. Os textos de exame, história, conduta e grupos educativos são os fornecidos pelo médico, transcritos sem alteração de conteúdo.
- **Exame físico e conduta do modelo:** cada linha só entra se for marcada; pode ser editada, e editar marca a linha. No modelo de saúde mental, as frases do exame psíquico marcadas formam um parágrafo.
- **Concordância:** o sexo informado ajusta as terminações dos textos-padrão (corada/corado, encaminhado/encaminhada). Sem sexo informado, vale a redação original do modelo.
- **Gineco-obstétricos:** DUM, menarca, sexarca, última colpocitologia oncótica, método anticonceptivo, G P C A, menopausa, última mamografia e queixas vaginais; ocultos para sexo masculino.
- **Medicações:** nome com sugestão a partir da REMUME de São Paulo (setembro de 2026), dose e intervalo; aceita texto livre.
- **Carga tabágica:** (cigarros por dia ÷ 20) × anos de tabagismo, em maços-ano.

## Decisões de implementação

- Comorbidades iniciais: HAS, DM2, DM2 insulino-dependente, hipotireoidismo, dislipidemia, obesidade, DPOC, depressão e ansiedade, mais um campo "Outras".
- Os atalhos de sono, intestino, etilismo, drogas e atividade apenas preenchem o campo, que continua editável.
- O modelo de saúde mental traz achados alterados (autocuidado prejudicado, humor deprimido), como no texto fornecido; a tela avisa para ajustar ao caso.
- A lista da REMUME é usada só como lista de nomes e apresentações, sem informação de disponibilidade.
- "EM ALEITAMENTO MATERNO" recebeu ponto final, para uniformizar com as demais frases.

## Testes

```
node --test testes/evolucao-clinica.teste.js
node testes/evolucao-clinica-navegador.teste.js
```

## Fontes

- Modelos de evolução do próprio médico (UBS São Jorge).
- Secretaria Municipal da Saúde de São Paulo. Relação Municipal de Medicamentos (REMUME) – itens entregues à população. Setembro de 2026.
