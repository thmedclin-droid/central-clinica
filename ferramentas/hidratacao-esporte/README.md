# Hidratação no esporte

Calculadora de uso em consulta: teste de sudorese, plano de hidratação e sódio para até três provas, conferência pós-prova e folha de orientação para impressão (A4).

É um único arquivo, `index.html`, com CSS, JavaScript e a fonte Montserrat embutidos. Abre direto do arquivo, sem internet. A marca usa apenas o símbolo da logo, enquadrado do PNG oficial em `assets/logo/logo.png` (arquivo sem alteração), ao lado do nome em texto.

## Privacidade

- Nada é salvo, enviado ou registrado: sem backend, cookies, analytics ou armazenamento local.
- A página bloqueia conexões de saída (`connect-src 'none'`).
- "Limpar tudo" (com confirmação), recarregar ou fechar a página apaga os dados.
- Testes e exemplos usam apenas dados fictícios.

## Entrada de números

Vírgula ou ponto são aceitos; os resultados aparecem com vírgula. Campo em branco ou inválido não gera erro: o resultado correspondente fica como "—".

## Fórmulas

### Teste de sudorese

| Resultado | Fórmula |
|---|---|
| Suor total (L) | peso antes − peso depois + líquido ingerido − urina (urina em branco = zero) |
| Taxa de sudorese (L/h) | suor total ÷ (duração ÷ 60) |
| Perda de peso (%) | (peso antes − peso depois) ÷ peso antes |
| % da FC máxima | FC média ÷ FC máxima |

### Por prova

Taxa usada: a taxa ajustada, se preenchida; senão, a do teste. Sem nenhuma das duas, a calculadora mostra "DADO A CONFIRMAR" e não estima.

| Resultado | Fórmula |
|---|---|
| Perda total (L) | taxa × duração ÷ 60 |
| Déficit tolerável (L) | 2 % do peso pré-prova |
| Piso (mL/h) | máx(0, perda total − déficit tolerável) ÷ (duração ÷ 60) × 1000 |
| Teto (mL/h) | taxa × 1000 |
| Perda de sódio (mg/h) | taxa × sódio do suor; na prova = × duração ÷ 60 |
| Sódio reposto (mg/h) | ingestão planejada × sódio da bebida ÷ 1000 |
| Déficit de sódio (mg/h) | perda − reposto; na prova (g) = × duração ÷ 60 ÷ 1000 |
| Antes da prova | 5 a 7 mL/kg 4 h antes; mais 3 a 5 mL/kg 2 h antes se não urinar ou urina concentrada |

### Pós-prova

Variação de peso, % de perda e faixa, suor total, taxa real (L/h), ingestão real (mL/h) e reposição = 150 % do déficit de peso (1,5 L por kg perdido).

## Parâmetros

| Parâmetro | Valores |
|---|---|
| Faixas de perda de peso | negativo = ganho de peso · 0–1 % sem efeito · 1–2 % limiar de atenção · 2–3 % começa a pesar · 3–5 % prejuízo claro · acima de 5 % risco clínico |
| Zonas de FC (limite inferior, % da FC máxima, editável) | Z1 55 · Z2 72 · Z3 82 · Z4 87 · Z5 92 · abaixo de 55 = "abaixo de Z1" |
| Sódio no suor, perfil estimado (mg/L) | perde pouco sal 460 · intermediário 1.150 · perde muito sal 1.840 (o valor medido tem precedência) |
| Estratégia | até 60 min = de acordo com a sede · entre 60 e 90 = avaliar calor e sudorese · acima de 90 min = reposição planejada |
| Sódio plasmático (mmol/L) | < 125 emergência · 125–130 sintomas inespecíficos · 130–135 leve ou assintomático |
| Fatores de risco para hiponatremia | prova acima de 240 min · sexo feminino · uso de AINE · ganho de peso prévio em prova |
| Intervalo entre goles (folha) | 15 min, editável |

Valores exatos nos limites: o limite pertence à faixa de cima (1,0 % → "1–2 %"; sódio 125 → "125–130"; 130 → "130–135"), exceto 5,0 %, que fica em "3–5 %". Prova de 60 min exatos = "de acordo com a sede"; 90 min exatos = "avaliar calor e sudorese".

## Sugestões (atalhos)

Atalhos de preenchimento; nenhum traz valor clínico novo, e todo campo continua editável.

- **Ingestão planejada:** botões "piso", "meio" e "teto" com os valores calculados para a prova (o piso é arredondado para cima e o teto para baixo; "meio" é o ponto médio). Só aparecem quando piso e teto estão calculados.
- **Intervalo entre goles:** 10, 15 ou 20 min.
- **Modalidade e clima:** lista de opções ao digitar, com texto livre mantido.
- **Observações:** três frases prontas, inseridas uma única vez cada.

## Alertas

- **Teste:** peso depois ≥ peso antes; condição diferente da prova; condição não informada.
- **Prova:** sem taxa de sudorese; taxa ajustada em uso; ingestão acima do teto; ingestão abaixo do piso; piso zero; ingestão a definir; bebida não cobre a perda de sódio; zona do teste diferente da zona prevista; fatores de risco para hiponatremia.
- **Pós-prova:** peso final igual ou maior que o inicial; faixas de sódio plasmático.

A folha do paciente não inclui cálculos nem alertas clínicos.

## Testes

```bash
node --test testes/hidratacao.teste.js
```

```bash
node testes/hidratacao-navegador.teste.js
```

O primeiro lê o motor de cálculo de dentro do `index.html` e confere os três casos obrigatórios, campos em branco (sem "NaN"), faixas e alertas. O segundo abre a página no navegador (Playwright) e confere os mesmos casos na tela, a folha impressa em uma página A4, a ordem do Tab, o "limpar tudo" e a ausência de requisições externas, cookies e armazenamento.

## Referências

- Sawka MN, et al. American College of Sports Medicine position stand: exercise and fluid replacement. 2007.
- Hew-Butler T, et al. Statement of the Third International Exercise-Associated Hyponatremia Consensus Development Conference. 2015.
- McDermott BP, et al. National Athletic Trainers' Association position statement: fluid replacement for the physically active. 2017.
- Kenefick RW. Drinking strategies: planned drinking versus drinking to thirst. 2018.
- Olympiatoppen. Escala de intensidade, versão 2, 2024 (zonas de frequência cardíaca).
