# Evolução – Saúde metabólica

Monta, por cliques e campos curtos, a evolução do consultório (saúde metabólica e longevidade) pronta para colar no prontuário. Dois modelos: **Consulta** e **Retorno**. Tudo é montado no navegador; nada é salvo nem enviado.

## Regras de texto (padrão do Dr. Túlio Castro)

- Caixa alta, títulos sem numeração em linha própria, um dado por linha, uma linha em branco entre seções.
- Seção sem dado é omitida; nunca se escreve "não informado" ou equivalente.
- Ordem da consulta: cabeçalho, queixa principal, anamnese / exame físico, antecedentes patológicos, antecedentes familiares, hábitos, suplementação, alergias, recordatório alimentar, padrão alimentar, cálculo do IMC, composição corporal, exames complementares, hipótese diagnóstica, avaliação nutrometabólica, hipóteses nutrometabólicas, necessidades nutricionais, condutas, pontos para consideração do médico.
- Exames: uma linha por segmento, data entre parênteses, exames separados por ` ||| ` (na tela, separe com ponto e vírgula).
- Condutas: digitadas pelo médico, uma por linha, na primeira pessoa; a tela conta as linhas (máximo de 15).
- Retorno: `RETORNO – data`, evolução comparativa, medicações em uso, bioimpedância, comparação com a anterior (`ANTERIOR → ATUAL (DIFERENÇA)`; percentuais em pontos percentuais), síntese e conduta.

## Cálculos

| Item | Regra | Fonte |
|---|---|---|
| IMC e classificação | peso ÷ altura²; faixas 18,5 / 25 / 30 / 35 / 40 | [C] |
| Peso de referência | IMC-alvo × altura² (perda de peso: 25; hipertrofia: 18 a 20, padrão 20) | [A] |
| Peso utilizado | IMC até 30: referência (ou o atual, se menor); IMC > 30: ajustado = referência + 0,25 × (atual − referência); 0,33 só quando escolhido | [A] |
| TMB | calorimetria indireta > BMR da bioimpedância > Mifflin-St Jeor com o peso utilizado (mulher −161; homem +5) | [A][B] |
| GET | TMB × fator de atividade informado | [A] |
| Déficit | 15% do GET (padrão) ou 300 a 500 kcal; se a meta ficar abaixo da TMB, usa 15% | [A] |
| Proteína | 1,8 g/kg do peso utilizado (editável) | [A] |
| Lipídios | 20 a 25% da meta calórica (padrão da tela: 25%) | [A] |
| Carboidratos | restante da meta calórica | [A] |
| Água | 35 mL × peso utilizado | [A] |

GET e déficit são arredondados antes da subtração, para a conta do texto fechar. Os passos do cálculo aparecem só na tela, fora do texto.

## Fontes

- [A] Padrão de consulta de saúde metabólica e longevidade do Dr. Túlio Castro (seções, ordem, formato do texto e regras de cálculo).
- [B] Mifflin MD, St Jeor ST, Hill LA, Scott BJ, Daugherty SA, Koh YO. A new predictive equation for resting energy expenditure in healthy individuals. Am J Clin Nutr. 1990;51(2):241-247.
- [C] Organização Mundial da Saúde. Obesity: preventing and managing the global epidemic. WHO Technical Report Series 894, 2000.

## O que é redação da ferramenta (revisar à vontade)

Listas de atalhos por clique: antecedentes, negativas de segurança, hipóteses com CID-10, hipóteses nutrometabólicas, sugestões de hábitos, tópicos do retorno e atalhos de conduta. Pontos automáticos de segurança: agonista de GLP-1/GIP sem negativa de MEN 2 marcada; "REALIZO" sem lote ou validade; mais de 15 linhas de conduta.

## Não incluído

Montagem do plano alimentar.

## Testes

```
node --test testes/evolucao-metabolica.teste.js
node testes/evolucao-metabolica-navegador.teste.js
```

## Hábitos por clique

Cada hábito fica em uma linha. Os botões marcam e desmarcam a opção no campo, com destaque em laranja; opções opostas se excluem (ex.: preservado/insônia, reparador/não reparador, frequências 1x a 7x por semana, intensidade, volumes de ingesta). Sedentário tira as atividades, e uma atividade tira o sedentário.
