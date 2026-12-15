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

## Vacinas pendentes e classificação do desenvolvimento

- **Vacinas pendentes:** com a caderneta marcada "Em atraso", a tela lista as vacinas das idades já alcançadas (agenda da Instrução Normativa de 2026) para marcar as que faltam. Só as marcadas entram no texto, na linha "VACINAS PENDENTES PARA A IDADE". A calculadora não decide o que está em atraso: quem marca é o médico, conferindo a caderneta.
- **Classificação do desenvolvimento:** escolha manual (adequado para a idade, alerta para o desenvolvimento, provável atraso), registrada como "DESENVOLVIMENTO NEUROPSICOMOTOR: …". Não há regra automática; "Marcar todos como presentes" sugere "adequado para a idade", que pode ser trocado.

## Marcos do desenvolvimento: roteiro do médico ajustado à SBP

A lista de marcos passou a ser o roteiro do Dr. Túlio (1 mês a 10 anos, mês a mês no primeiro ano), no lugar da transcrição da cartilha da SBP. Nas idades que a cartilha cobre (2, 4, 6, 9, 12, 15 e 18 meses; 2 anos; 2 anos e 6 meses; 3, 4 e 5 anos), o roteiro foi ajustado a ela: marco que a cartilha só lista em idade mais tardia foi levado para essa idade ou reescrito com a redação dela. Principais ajustes:

- 6 meses: "rola nos dois sentidos" virou "rola"; "transfere objetos entre as mãos" foi para os 9 meses; "balbucia" virou "reveza sons com o cuidador".
- 9 meses: saiu "fica em pé com apoio" (cartilha: 12 meses); pinça inicial descrita como "usa os dedos para puxar alimentos".
- 12 meses: "fica em pé sozinho" e "primeiros passos" viraram "puxa-se para ficar em pé" e "anda segurando nos móveis"; "aponta" ficou só aos 15 meses; fala descrita como "chama mamã ou papá".
- 15 meses: "anda sozinho" virou "dá alguns passos sozinho"; "rabisca" ficou só aos 18 meses.
- 18 meses: saíram "corre" (2 anos) e "aponta partes do corpo" (2 anos); "usa colher" virou "tenta usar colher"; "sobe degraus com ajuda" virou "sobe e desce de sofá ou cadeira sem ajuda".
- 2 anos: "pula com os dois pés", "vira páginas", "nomeia objetos" e "brincadeira paralela" foram para 2 anos e 6 meses.
- 3 e 4 anos: "conta fatos" foi para os 4 anos; "pula em um pé", "conta histórias" e "entende regras" ficaram só aos 5 anos.

As idades de 1, 3, 5, 7, 8, 10 e 11 meses, 6 anos e 7 a 10 anos não têm lista na cartilha: valem como roteiro do médico. Idade sem lista própria (por exemplo 13 ou 20 meses) usa a lista anterior mais próxima.

- **Texto:** "MARCOS DE DESENVOLVIMENTO (IDADE): …" com os presentes, "MARCOS AUSENTES: …" com os não marcados e "SINAIS DE ALERTA: …" com os sinais marcados. Sem nenhum marco marcado, nada disso entra.
- **Sinais de alerta:** lista do médico, mostrada a partir da idade de cada sinal.
- **Classificação automática** (regra desta ferramenta, não de diretriz; a escolha manual prevalece): sinal de alerta marcado = provável atraso; algum marco da idade ausente = alerta para o desenvolvimento; todos presentes = adequado para a idade.
