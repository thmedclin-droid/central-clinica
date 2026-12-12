# Pré-natal de risco habitual

Calculadora de apoio à consulta de pré-natal na UBS. Arquivo único (`index.html`), sem servidor, sem armazenamento e sem requisições externas.

## O que calcula

- **Datação:** idade gestacional na data da consulta e data provável do parto, pela DUM ou por ultrassonografia (data do exame + idade gestacional no exame). DPP = dia zero + 280 dias.
- **Formato da idade gestacional:** semanas+dias (por exemplo, 8+3 = 8 semanas e 3 dias), tanto na entrada da ultrassonografia quanto no resultado. A entrada aceita também "8s3d", "8 3" ou só "8".
- **Trimestre:** até 13 semanas e 6 dias; 14 a 27 semanas e 6 dias; 28 semanas em diante.
- **Retorno:** mensal até a 28ª semana; quinzenal da 28ª à 36ª; semanal da 36ª à 41ª.
- **Marcos com data:** 15 marcos do protocolo (exames, vacinas, medicações, encaminhamentos).
- **Ganho de peso:** IMC pré-gestacional, classificação e faixas da tabela reproduzida no protocolo.
- **Classificações:** pressão arterial, glicemia de jejum, TOTG 75 g, hemoglobina e TSH.
- **AAS:** 1 fator de alto risco ou 2 moderados.

## Limiares transcritos do protocolo [A]

| Item | Regra |
|---|---|
| Hipertensão leve | PAS ≥ 140 e < 150 e/ou PAD ≥ 90 e < 100 mmHg |
| Hipertensão moderada | PAS ≥ 150 e < 160 e/ou PAD ≥ 100 e < 110 mmHg |
| Hipertensão grave | PAS ≥ 160 e/ou PAD ≥ 110 mmHg |
| Controle semanal na UBS | PAS > 130 e < 139 ou PAD > 80 e < 89 mmHg (a calculadora usa 131–139 e 81–89) |
| Glicemia de jejum | < 92 normal; 92 a 125 DMG; ≥ 126 DM (PNAR) |
| TOTG 75 g | DMG: jejum 92–125, 1ª hora ≥ 180 ou 2ª hora 153–199; DM: jejum ≥ 126 ou 2ª hora ≥ 200 |
| Anemia | Hb < 11 g/dL |
| TSH | 1º trimestre 0,1–2,5; 2º 0,2–3; 3º 0,3–3 mU/L; acima de 10 citado como suspeita de hipotireoidismo subclínico |
| AAS 100 mg | início a partir da 12ª semana (preferencialmente antes da 16ª, no máximo até a 20ª), até a 36ª |

Ganho de peso (tabela do Institute of Medicine reproduzida em [A], p. 7):

| IMC pré-gestacional | Até a 14ª semana | Semanal no 2º e 3º trimestres | Total |
|---|---|---|---|
| < 18,5 | 1,0–3,0 kg | 0,51 (0,44–0,58) kg | 12,5–18,0 kg |
| 18,5–24,9 | 1,0–3,0 kg | 0,42 (0,35–0,50) kg | 11,5–16,0 kg |
| 25–29,9 | 1,0–3,0 kg | 0,28 (0,23–0,33) kg | 7,0–11,5 kg |
| ≥ 30 | 0,2–2,0 kg | 0,22 (0,17–0,27) kg | 5,0–9,0 kg |

## Decisões de implementação (não constam do protocolo)

- A regra de Naegele e a divisão em trimestres são convenções obstétricas correntes; o protocolo não as descreve.
- A "faixa esperada até esta IG" é derivada da tabela: ganho até a 14ª semana + ganho semanal × semanas após a 14ª. A tela avisa que é um cálculo.
- O "Texto para o prontuário" resume os dados informados e as classificações; quando a página é aberta dentro da Evolução clínica, o botão "Inserir na evolução" envia esse texto e as datas (IG, DUM, DPP, 1ª USG) para ela, sem gravar nada.
- Com DUM e ultrassonografia preenchidas, a calculadora mostra a diferença em dias e deixa a escolha ao médico; não aplica critério de redatação.
- O protocolo escreve o TSH acima de 10 mU/L como "suspeita de hipotireoidismo subclínico"; a frase foi mantida como citação, sem interpretação.

## Fontes

- **[A]** Prefeitura do Município de São Paulo, Secretaria Municipal da Saúde, Área Técnica da Saúde da Mulher. Protocolo de pré-natal (PN) com risco habitual (baixo risco). 2025.
- **[B]** Institute of Medicine. Parâmetros de ganho de peso por IMC pré-gestacional (tabela reproduzida em [A]).
- **[C]** Rede Brasileira de Estudos sobre Hipertensão na Gravidez. Pré-eclâmpsia — Protocolo 2023 (quadro reproduzido em [A]).

## Testes

```
node --test testes/pre-natal.teste.js
node testes/pre-natal-navegador.teste.js
```

Todos os exemplos usam dados fictícios.
