# Insulinização no DM2

Calculadora de apoio ao início e à titulação de insulina no diabete melito tipo 2 na UBS. Arquivo único (`index.html`), sem servidor, sem armazenamento e sem requisições externas.

## Regras transcritas do PCDT [A]

| Etapa | Regra |
|---|---|
| Indicação de basal e bolus | Considerar com HbA1c > 9% ou glicemia de jejum ≥ 300 mg/dL, sintomas de hiperglicemia aguda ou intercorrências |
| Início da NPH | À noite, antes de dormir (próximo às 22 h ou 8 h antes do desjejum): 10 U ou 0,1 a 0,2 U/kg |
| Titulação da NPH noturna | + 2 U a cada 3 dias até a meta de jejum; glicemia de jejum < 70 mg/dL ou hipoglicemia noturna: − 2 U a 4 U |
| Segunda dose de NPH | Jejum no alvo e HbA1c acima da meta: 80% da dose noturna, 2/3 pela manhã e 1/3 antes de dormir |
| Titulação da dose da manhã | + 1 U a 3 U a cada 3 dias, até glicemia antes do jantar entre 80 e 130 mg/dL |
| Insulina regular | HbA1c acima da meta, jejum adequado e duas doses de NPH: 3 U a 4 U na refeição de maior glicemia pós-prandial; + 1 U duas vezes por semana; alvo pós-prandial 90 a 180 mg/dL |
| Fator de correção | 50 inicialmente, ou 1800 ÷ dose total diária de insulina |
| Bolus de correção | (glicemia atual − limite superior do objetivo) ÷ fator de correção (Quadro 7) |
| Algoritmo simplificado | Quadro 8: < 50 = − 2 U; < 70 = − 1 U; 70 a 130 = 0; 131–180 = + 1; 181–230 = + 2; 231–280 = + 3; 281–330 = + 4; > 330 = + 5 U |
| Dose total diária | 0,5 a 1,0 U/kg/dia, até 1,5 nos mais obesos |
| Basal | < 0,5 U/kg/dia em plenamente insulinizados; até 0,75 U/kg/dia com maior obesidade e resistência |

Metas (Quadro 6):

| Perfil | HbA1c | Jejum | 2 h pós-prandial | Ao deitar |
|---|---|---|---|---|
| Adulto com DM2 | < 7,0% | 80–130 | < 180 | 90–150 |
| Idoso saudável | < 7,5% | 80–130 | < 180 | 90–150 |
| Idoso comprometido | < 8,0% | 90–150 | < 180 | 100–180 |
| Idoso muito comprometido | evitar sintomas | 100–180 | — | 110–200 |

## Glargina no SUS [B]

| Item | Regra |
|---|---|
| Público elegível na APS | Pessoas com 70 anos ou mais com DM1 ou DM2; crianças e adolescentes com DM1 de 2 a menos de 18 anos |
| NPH uma vez ao dia | Conversão 1:1, mantendo o horário |
| NPH duas ou mais vezes ao dia | Reduzir aproximadamente 20% da dose total diária; glargina uma vez ao dia, preferencialmente no horário da maior dose anterior |
| Sem insulina prévia | Iniciar e titular como a NPH (0,1 a 0,2 U/kg), manhã ou noite, em horário fixo [A] |
| Titulação | Individualizada, pela glicemia de jejum, em intervalos de até três dias |
| Componente Especializado | Quem já é acompanhado no Ceaf mantém as regras vigentes |

Exemplo da nota técnica reproduzido nos testes: NPH 20 U + 10 U = 30 U; 30 × 0,8 = 24 U de glargina uma vez ao dia.

## Decisões de implementação

- A meta de jejum usada na titulação é a do Quadro 6 para o perfil escolhido. O texto da seção 8.3.4.1 cita "até 180 mg/dL" para idosos comprometidos ou muito comprometidos, enquanto o Quadro 6 traz 90–150 e 100–180; prevaleceu o quadro.
- Glicemia de jejum entre 70 mg/dL e o limite inferior da meta, e glicemia antes do jantar abaixo de 80 mg/dL: o protocolo não define o ajuste; a calculadora mostra "avaliar".
- A segunda dose é mostrada com o resultado exato da regra; o arredondamento fica a critério do médico.
- A nota "d" do Quadro 15 fala em glicemia pré-prandial entre 90 e 180 mg/dL; o texto da seção 8.3.4.3 fala em pós-prandial. A tela segue o texto.
- Com as duas doses de NPH iguais, a nota técnica não define o horário da glargina; a tela informa isso.
- Degludeca, glargina 300 U/mL e análogos de ação rápida não foram incluídos.

## Fontes

- **[A]** Ministério da Saúde. Protocolo Clínico e Diretrizes Terapêuticas do Diabete Melito Tipo 2. Portaria SCTIE/MS nº 13, de 21 de fevereiro de 2026.
- **[B]** Ministério da Saúde. Nota Técnica Conjunta nº 169/2026-DAF/SCTIE/DEPROS/SAPS/DAET/SAES/MS, de 15 de junho de 2026. Revoga a Nota Técnica nº 26/2026 e a Nota Técnica Conjunta nº 32/2026.

## Testes

```
node --test testes/insulinizacao.teste.js
node testes/insulinizacao-navegador.teste.js
```

Todos os exemplos usam dados fictícios.

## Dentro da Evolução clínica

Aberta pela Evolução clínica, a calculadora esconde o cabeçalho, recebe idade e peso e ganha o botão "Inserir na evolução", que envia um texto em maiúsculas com o perfil e as metas, a HbA1c e a glicemia de jejum informadas, a dose inicial de NPH (quando não há NPH em uso) ou a titulação da NPH noturna e da manhã com a nova dose, e a insulina regular diária. Nada é salvo.

## Texto para a evolução

Entra só a dose que o médico digitou (prescrita): NPH antes de dormir, NPH antes do desjejum e insulina regular, com a titulação calculada quando há glicemia, e a dose total diária com U/kg/dia quando há peso. A dose inicial sugerida (10 U ou 0,1 a 0,2 U/kg) aparece só na tela.

Glargina: a seção 5 tem o campo "Glargina prescrita (U/dia)" e o horário (manhã ou noite). Com glargina digitada, o texto traz "INSULINA GLARGINA: X U 1 VEZ AO DIA, À NOITE." no lugar das linhas de NPH, e a dose total soma glargina e regular. A dose de glargina calculada pela nota técnica fica só na tela.

O texto enviado à evolução não tem cabeçalho (regra do médico para todas as calculadoras).
