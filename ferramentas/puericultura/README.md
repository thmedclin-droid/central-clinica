# Puericultura

Calculadora de apoio à consulta de puericultura na UBS, de 0 a 10 anos incompletos: idade, escores z pelos padrões de crescimento da OMS com a classificação do estado nutricional, calendário vacinal do PNI de 2026, marcos do desenvolvimento e texto para o prontuário. Nada é salvo nem enviado.

## Crescimento

- **0 a 5 anos incompletos:** WHO Child Growth Standards (2006), tabelas expandidas por dia de vida (0 a 1856 dias): peso para a idade, comprimento/estatura para a idade, IMC para a idade, perímetro cefálico para a idade, peso para o comprimento (45 a 110 cm) e peso para a estatura (65 a 120 cm).
- **5 a 10 anos incompletos:** referência OMS 2007, tabela mensal com interpolação linear de L, M e S: peso, estatura e IMC para a idade.
- **Escore z:** z = ((y/M)^L − 1) / (S × L). Nos índices com peso (peso para a idade, IMC, peso para a estatura), além de ±3 DP vale o ajuste dos programas da OMS: z = 3 + (y − DP3) / (DP3 − DP2), e o simétrico para −3.
- **Idade:** em dias (0 a 5 anos) ou em meses decimais, dias ÷ 30,4375 (5 a 10 anos), como nos pacotes anthro e anthroplus da OMS.
- **Peso para a estatura:** tabela de comprimento antes de 731 dias e de estatura a partir daí, com interpolação a cada 0,1 cm.

Os parâmetros L, M e S ficam no bloco `dados` do `index.html` (gerado a partir das tabelas da OMS; não editar à mão).

## Classificação (SBP, 2021, Tabela 1)

| Escore z | Peso/idade | Peso/estatura e IMC (0 a 5 anos) | IMC (5 a 10 anos) | Estatura/idade |
|---|---|---|---|---|
| < −3 | Muito baixo peso | Magreza acentuada | Magreza acentuada | Muito baixa estatura |
| ≥ −3 e < −2 | Baixo peso | Magreza | Magreza | Baixa estatura |
| ≥ −2 e ≤ +1 | Peso adequado | Eutrofia | Eutrofia | Estatura adequada |
| > +1 e ≤ +2 | Peso adequado | Risco de sobrepeso | Sobrepeso | Estatura adequada |
| > +2 e ≤ +3 | Peso elevado | Sobrepeso | Obesidade | Estatura adequada |
| > +3 | Peso elevado | Obesidade | Obesidade grave | Estatura adequada |

## Calendário vacinal (Instrução Normativa do CNV 2026, agenda oportuna)

Ao nascer: BCG e hepatite B. 2 meses: penta, VIP, rotavírus e pneumocócica 20-valente (1ªs doses). 3 meses: meningocócica C. 4 meses: penta, VIP, rotavírus e pneumocócica (2ªs doses; pneumocócica 10-valente durante a transição). 5 meses: meningocócica C. 6 meses: penta e VIP (3ªs doses), covid-19 (1ª) e influenza anual (6 meses a 5 anos, 11 meses e 29 dias). 7 meses: covid-19 (2ª). 9 meses: febre amarela e covid-19 (3ª). 12 meses: pneumocócica 20-valente (reforço), meningocócica ACWY (reforço) e tríplice viral (1ª). 15 meses: DTP e VIP (1ºs reforços), tríplice viral (2ª), varicela (1ª) e hepatite A. 4 anos: DTP e VIP (2ºs reforços), febre amarela (reforço) e varicela (2ª). 9 anos: HPV4.

## Marcos do desenvolvimento

Listas de 2, 4, 6, 9, 12, 15, 18, 24, 30, 36, 48 e 60 meses da cartilha da SBP (tradução do programa "Learn the Signs. Act Early." do CDC), transcritas com conferência visual das páginas. A tela mostra a lista da idade mais recente já alcançada.

## Decisões de implementação (não vêm das fontes)

- **Faixa etária:** 0 a 10 anos incompletos (a do calendário vacinal da criança).
- **Comprimento ou estatura:** a tela assume medida deitada antes de 2 anos e em pé a partir de 2 anos; não aplica a correção de 0,7 cm para medida feita na outra posição.
- **Prematuridade:** não há correção de idade.
- **Perímetro cefálico:** só o escore z; a tabela de classificação lida não traz esse índice.
- **Fonte dos marcos:** cartilha da SBP, porque os arquivos da Caderneta da Criança no site da BVS não puderam ser baixados.
- **Marcos após os 5 anos:** a lista dos 5 anos aparece até 5 anos, 11 meses e 29 dias; depois, nenhuma.
- **Caixas dos marcos:** marcada = presente. As não marcadas entram no texto como "não assinalados", e só quando ao menos uma foi marcada.
- **Vacinas:** a tela destaca as idades já alcançadas, mas não registra doses aplicadas; a situação da caderneta é informada pelo médico (em dia ou em atraso). Atualização de atrasos, intervalos mínimos, limites de idade, dengue e vacinas de campanha não foram incluídos.
- **Aviso de valor extremo:** escore z além de ±5.
- **Data da consulta:** começa na data de hoje e pode ser alterada.

## Testes

```
node --test testes/puericultura.teste.js
node testes/puericultura-navegador.teste.js
```

O primeiro confere que as colunas de −4 a +4 DP das tabelas expandidas da OMS dão o escore z correspondente (144 linhas sorteadas) e reproduz os casos de teste do pacote anthroplus para 5 a 10 anos (`testes/dados/oms-crescimento-referencia.json`). Dados fictícios.

## Fontes

- World Health Organization. WHO Child Growth Standards (2006), tabelas expandidas de escore z.
- World Health Organization. Growth reference data for 5-19 years (2007); pacotes anthro 1.1.0 e anthroplus 1.1.0.
- Sociedade Brasileira de Pediatria. Manual de Orientação: Avaliação Nutricional da Criança e do Adolescente. 2ª edição atualizada, 2021.
- Ministério da Saúde. Instrução Normativa do Calendário Nacional de Vacinação – Ano 2026.
- Sociedade Brasileira de Pediatria. Cartilha de marcos do desenvolvimento, 2 meses a 5 anos, 2024.

## Uso dentro da Evolução clínica

Quando a página é aberta pela Evolução clínica (`#evolucao` no endereço), aparece o botão "Inserir na evolução", que envia o texto do resultado à página que a abriu. Nada é gravado nem transmitido pela rede.
