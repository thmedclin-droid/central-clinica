# Risco cardiovascular (SBC)

Calculadora de apoio à consulta na UBS. Estima o risco de evento aterosclerótico em 10 anos pelo escore PREVENT e mostra a categoria de risco e as metas lipídicas da Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose da SBC (2025), com um texto pronto para o prontuário. Nada é salvo nem enviado.

A versão anterior mostrava também o escore da OMS (2019) e a via clínica HEARTS 2.0. Eles foram retirados para a tela e o texto do prontuário trazerem uma única estratificação.

## Escore PREVENT e categorias da SBC (2025)

- **Escore:** PREVENT, modelo básico, risco de evento aterosclerótico (morte coronária, infarto não fatal ou AVC) em 10 anos; 30 a 79 anos, sem doença cardiovascular prévia.
- **Variáveis:** sexo, idade, colesterol total, HDL-c, PA sistólica, uso de anti-hipertensivo, diabetes, tabagismo, uso de estatina e TFGe. O IMC não entra neste desfecho (coeficiente zero).
- **Cálculo:** regressão logística com termos centrados (idade 55; não-HDL 3,5 mmol/L; HDL 1,3 mmol/L; PAS 130; TFGe 90), splines em PAS (110) e TFGe (60) e interações com a idade; mmol/L = mg/dL × 0,02586.
- **Limites de entrada do escore:** PAS 90–180 mmHg; colesterol total 130–320 mg/dL; HDL-c 20–100 mg/dL; TFGe 15–140. Fora deles o escore não é calculado.
- **Categorias (Tabela 4.1):** baixo < 5%; intermediário 5 a < 20%; alto ≥ 20%. Também: LDL-c 160–189 → intermediário; LDL-c ≥ 190 → alto; DM2 em homem < 50 ou mulher < 56 anos → intermediário, acima disso → alto; fator agravante sobe uma categoria; doença aterosclerótica significativa ou evento prévio → muito alto, sem escore.
- **Metas (Tabela 3.1):** LDL-c < 115 / < 100 / < 70 / < 50 mg/dL e não-HDL-c < 145 / < 130 / < 100 / < 80 mg/dL para risco baixo / intermediário / alto / muito alto.
- **Valores referenciais (Tabela 3.1):** colesterol total < 190 mg/dL; HDL-c > 40 mg/dL.

Os coeficientes estão no bloco `motor` do `index.html`.

## Valores de referência exibidos

- **Lipídios (SBC 2025):** colesterol total, HDL-c, LDL-c e não-HDL-c (os dois últimos pela categoria de risco).
- **Circunferência abdominal (PCDT de Sobrepeso e Obesidade em Adultos, Quadro 3):** o PCDT descreve o perímetro da cintura como marcador de maior risco cardiometabólico. Pontos de corte usados, fixos por sexo: risco cardiovascular elevado com ≥ 80 cm (mulher) ou ≥ 94 cm (homem); significativamente elevado com ≥ 88 cm (mulher) ou ≥ 102 cm (homem).

A diretriz da SBC não traz referência de pressão arterial, IMC nem TFGe; esses campos aparecem sem referência.

## Decisões de implementação (não vêm das fontes)

- **Critérios da SBC não coletados:** estratificadores de risco do diabetes (EAR/EMAR), aterosclerose subclínica, escore de cálcio, lipoproteína(a) e risco extremo. A tela avisa; a categoria mostrada é a mínima e pode ser maior.
- **Fator agravante:** é uma caixa única, marcada a critério clínico; a lista da Tabela 4.3 não foi reproduzida.
- **Limites de entrada do PREVENT:** vieram do pacote de referência, não da diretriz.
- **PA diastólica, peso e altura:** campos de registro, que vão para o texto do prontuário. A tela mostra o IMC e a relação cintura-estatura (cintura ÷ altura) sem classificar.
- **Pontos de corte da cintura:** um valor fixo por sexo, o da primeira linha do Quadro 3 do PCDT (os cortes clássicos de 80/88 e 94/102 cm). As demais linhas do quadro não são usadas, por decisão do usuário.
- **Cintura e categoria da SBC:** o marcador de cintura é informativo e não altera a categoria de risco nem as metas; para isso existe a caixa de fator agravante, a critério clínico.
- **Texto para o prontuário:** em maiúsculas, só com os dados informados e o resultado; campos em branco são omitidos e o tratamento não entra.

## Testes

```
node --test testes/risco-cardiovascular.teste.js
node testes/risco-cardiovascular-navegador.teste.js
```

O primeiro reproduz o exemplo publicado do PREVENT nos cinco desfechos (`testes/dados/prevent-base-10anos.json`, do pacote preventr, licença MIT). Dados fictícios.

## Fontes

- Rached FH, et al. Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose – 2025. Arq Bras Cardiol. 2025;122(9):e20250640.
- Khan SS, Matsushita K, Sang Y, et al. Development and validation of the American Heart Association's PREVENT equations. Circulation. 2024;149(6):430-449.
- preventr, versão 0.12.2 (pacote R com os coeficientes do PREVENT).
- Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas de Sobrepeso e Obesidade em Adultos. Portaria SCTIE/MS nº 53, de 11 de novembro de 2020.

## Uso dentro da Evolução clínica

Quando a página é aberta pela Evolução clínica (`#evolucao` no endereço), aparece o botão "Inserir na evolução", que envia o texto do resultado à página que a abriu. Nada é gravado nem transmitido pela rede.

## Escolha automática do escore

- **Com exames** (colesterol total, HDL-c e TFGe): escore PREVENT, categorias e metas da SBC de 2025.
- **Sem exames** (falta qualquer um dos três): escore da OMS de 2019 sem laboratório (idade, sexo, tabagismo, PA sistólica e IMC), para 40 a 80 anos, com os coeficientes e a recalibração da região América Latina Tropical. Os dois modelos da OMS são conferidos contra 200 casos de referência do programa dos autores.
- **Faixas usadas com o escore da OMS:** < 5% baixo, 5 a < 10% intermediário, ≥ 10% alto. O corte de 10% é o de alto risco da via HEARTS; a separação em 5% é desta ferramenta, para a regra de retorno do médico.
- **Limites:** o escore sem laboratório não inclui o diabetes e não gera metas de LDL-c; o texto pede refazer com o PREVENT quando houver exames.

## Texto para o prontuário

Classificação do risco na primeira linha (categoria e escore), critério e metas; depois "PARÂMETROS UTILIZADOS", só com o que foi preenchido. Sem categoria de risco, nada vai para a evolução. IMC com classificação (OMS; SISVAN a partir de 60 anos) e circunferência abdominal acima do corte como "RISCO CARDIOMETABÓLICO AUMENTADO" ou "MUITO AUMENTADO".


## Dentro da Rotina HAS/DM

Na Rotina HAS/DM da Evolução clínica, a calculadora abre sozinha dentro de "Sinais vitais e medidas". O que for digitado nos sinais vitais e nos exames segue para ela enquanto estiver aberta, e o resultado vai para a evolução a cada mudança, sem clique. O texto traz só o que foi preenchido: não há mais a frase sugerindo refazer pelo PREVENT.
