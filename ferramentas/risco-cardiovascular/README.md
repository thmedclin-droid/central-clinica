# Risco cardiovascular (OMS/HEARTS e SBC)

Calculadora de apoio à consulta na UBS. Estima o risco em 10 anos por dois escores: o da OMS de 2019, com a classificação, as metas e o tratamento complementar da via clínica HEARTS 2.0 da OPAS; e o PREVENT, adotado pela Diretriz Brasileira de Dislipidemias da SBC de 2025, com as categorias de risco e as metas lipídicas da diretriz. Os cálculos são feitos no navegador; nada é salvo nem enviado.

## Escore de risco (OMS, 2019)

- **Desfecho:** infarto do miocárdio ou morte coronariana e AVC, fatais ou não, em 10 anos.
- **Faixa de idade:** 40 a 80 anos. Fora dela o escore não é calculado.
- **Modelo com laboratório:** idade, sexo, PA sistólica, colesterol total, tabagismo e diabetes. Usado quando o colesterol total é informado.
- **Modelo sem laboratório:** idade, sexo, PA sistólica, IMC e tabagismo. Usado quando não há colesterol.
- **Cálculo:** variáveis centradas (idade − 60; PAS − 120; colesterol − 6 mmol/L; IMC − 25); preditor linear com interações com a idade; P = 1 − S0^exp(LP), separadamente para doença coronariana e AVC; recalibração P' = 1 − exp(−exp(a + b·ln(−ln(1 − P)))); risco = 1 − (1 − P'coronariana)(1 − P'AVC).
- **Recalibração:** região América Latina Tropical (Brasil e Paraguai), parâmetros de 2017.
- **Conversão do colesterol:** mmol/L = mg/dL ÷ 38,67.

Os coeficientes e os parâmetros estão no bloco `motor` do `index.html`.

## Via clínica HEARTS 2.0

- **Alto risco:** doença cardiovascular estabelecida, doença renal crônica (TFGe < 60 mL/min/1,73 m² e/ou RAC ≥ 30 mg/g por mais de 3 meses), diabetes mellitus ou escore de risco ≥ 10%.
- **Diagnóstico de hipertensão:** ≥ 140/90 mmHg sem alto risco; ≥ 130/80 mmHg em alto risco.
- **Meta de pressão:** < 140/90 mmHg sem alto risco; < 130/80 mmHg em alto risco.
- **Tratamento complementar:** doença cardiovascular — atorvastatina 80 mg/dia, empagliflozina 10 mg/dia, AAS 81 mg/dia; diabetes ou DRC — atorvastatina 20 mg/dia, empagliflozina 10 mg/dia; escore ≥ 10% — atorvastatina 20 mg/dia.
- **Protocolo de hipertensão:** cinco passos com reavaliação a cada 2 semanas e encaminhamento se não houver controle após um mês no passo 5. Não indicado para mulheres com potencial reprodutivo.
- **Acompanhamento:** a cada 6 meses sem alto risco; a cada 3 meses em alto risco.
- **Metas ideais:** PA < 120/80; IMC 18,5–24,9; LDL < 100 (< 70 em alto risco); glicemia de jejum < 100; HbA1c < 5,7% (< 7% em diabetes); RAC < 30 mg/g.

## Escore PREVENT e categorias da SBC (2025)

- **Escore:** PREVENT, modelo básico, risco de evento aterosclerótico (morte coronária, infarto não fatal ou AVC) em 10 anos; 30 a 79 anos, sem doença cardiovascular prévia.
- **Variáveis:** sexo, idade, colesterol total, HDL-c, PA sistólica, uso de anti-hipertensivo, diabetes, tabagismo, uso de estatina e TFGe. O IMC não entra neste desfecho (coeficiente zero).
- **Cálculo:** regressão logística com termos centrados (idade 55; não-HDL 3,5 mmol/L; HDL 1,3 mmol/L; PAS 130; TFGe 90), splines em PAS (110) e TFGe (60) e interações com a idade; mmol/L = mg/dL × 0,02586.
- **Limites de entrada do escore:** PAS 90–180 mmHg; colesterol total 130–320 mg/dL; HDL-c 20–100 mg/dL; TFGe 15–140. Fora deles o escore não é calculado.
- **Categorias (Tabela 4.1):** baixo < 5%; intermediário 5 a < 20%; alto ≥ 20%. Também: LDL-c 160–189 → intermediário; LDL-c ≥ 190 → alto; DM2 em homem < 50 ou mulher < 56 anos → intermediário, acima disso → alto; fator agravante reclassifica baixo → intermediário e intermediário → alto; doença aterosclerótica ou evento prévio → muito alto.
- **Metas (Tabela 3.1):** LDL-c < 115 / < 100 / < 70 / < 50 mg/dL e não-HDL-c < 145 / < 130 / < 100 / < 80 mg/dL para risco baixo / intermediário / alto / muito alto.
- **Valores referenciais (Tabela 3.1):** colesterol total < 190 mg/dL; HDL-c > 40 mg/dL.

## Valores de referência exibidos

PA ideal < 120/80 e IMC 18,5–24,9 (HEARTS); TFGe ≥ 60 (critério de DRC da HEARTS); colesterol total, HDL-c, LDL-c e não-HDL-c (SBC 2025). A circunferência abdominal não tem ponto de corte nas fontes lidas.

## Decisões de implementação (não vêm das fontes)

- **Critérios da SBC não coletados:** estratificadores de risco do diabetes (EAR/EMAR), aterosclerose subclínica, escore de cálcio, lipoproteína(a) e risco extremo. A tela avisa; a categoria mostrada é a mínima pelos dados informados.
- **Fator agravante:** é uma caixa única, marcada a critério clínico; a lista da Tabela 4.3 não foi reproduzida.
- **Limites de entrada do PREVENT:** vieram do pacote de referência, não da diretriz.

- **Escolha do modelo:** automática, pelo preenchimento do colesterol total.
- **Diabetes no modelo sem laboratório:** não entra no cálculo (o modelo não tem essa variável); a tela avisa, e a classificação de alto risco considera o diabetes.
- **Intervalos de conferência:** PAS 70–250 mmHg, colesterol 2–12 mmol/L e IMC 12–60 kg/m² geram apenas aviso; são limites de plausibilidade, não do modelo.
- **Pressão "dentro da meta":** sistólica e diastólica abaixo do limite; sem diastólica, só a sistólica é avaliada.
- **Faixas coloridas das tabelas impressas da OMS** (< 5%, 5–< 10% etc.): não foram incluídas; a tela usa só o corte de 10% da via clínica.
- **Circunferência abdominal:** campo de registro. A tela mostra a medida e a relação cintura-estatura (cintura ÷ altura), sem classificar: as fontes da ferramenta não trazem pontos de corte.
- **Texto para o prontuário:** em maiúsculas, só com os dados informados e o resultado; campos em branco são omitidos e o tratamento não entra.
- **Medicamentos:** são os exemplos da via clínica, sem conferência com a REMUME.

## Testes

```
node --test testes/risco-cardiovascular.teste.js
node testes/risco-cardiovascular-navegador.teste.js
```

O primeiro reproduz o exemplo publicado do PREVENT nos cinco desfechos (`testes/dados/prevent-base-10anos.json`, do pacote preventr, licença MIT) e os 200 casos de referência do programa dos autores (`testes/dados/oms-referencia.json`, extraídos do pacote WHORiskCalculator, licença MIT; dados sintéticos).

## Fontes

- Kaptoge S, Pennells L, De Bacquer D, et al. World Health Organization cardiovascular disease risk charts: revised models to estimate risk in 21 global regions. Lancet Glob Health. 2019;7(10):e1332-e1345.
- WHORiskCalculator, versão 1.1.0 (pacote R que reproduz o programa `whocvdrisk` dos autores).
- Rached FH, et al. Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose – 2025. Arq Bras Cardiol. 2025;122(9):e20250640.
- Khan SS, Matsushita K, Sang Y, et al. Development and validation of the American Heart Association's PREVENT equations. Circulation. 2024;149(6):430-449.
- preventr, versão 0.12.2 (pacote R com os coeficientes do PREVENT).
- Organização Pan-Americana da Saúde. Via clínica padrão HEARTS 2.0 (arquivo de agosto de 2026).
