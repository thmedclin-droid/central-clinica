# Função renal e medicamentos

Calculadora de apoio à consulta na UBS. Estima a TFG pela creatinina, classifica a função renal e mostra as contraindicações e precauções renais dos medicamentos da REMUME, como constam no Guia Farmacêutico da SMS/SP. **Não calcula dose ajustada.** Os cálculos são feitos no navegador; nada é salvo nem enviado.

## Cálculo

- **TFGe principal, CKD-EPI 2021 (sem raça):** 142 × min(Cr/k, 1)^a × max(Cr/k, 1)^-1,200 × 0,9938^idade × 1,012 [se mulher]; k = 0,7 (mulher) ou 0,9 (homem); a = -0,241 (mulher) ou -0,302 (homem). Creatinina em mg/dL; adultos.
- **Equação impressa no PCDT de DM2 (CKD-EPI 2009):** 141 × min(Cr/k, 1)^a × max(Cr/k, 1)^-1,209 × 0,993^idade × 1,018 [se mulher] × 1,159 [se negro]; a = -0,329 (mulher) ou -0,411 (homem). Mostrada como segunda linha, com e sem o fator de raça.
- **Categorias por TFG (SBC 2025, Tabela 4.7):** G1 ≥ 90; G2 60–89; G3a 45–59; G3b 30–44; G4-G5 < 30.
- **Albuminúria (mesma tabela):** < 30 mg/g normal; 30–299 moderadamente aumentada; ≥ 300 muito aumentada.
- **Critério de DRC (HEARTS 2.0):** TFGe < 60 e/ou relação albumina-creatinina ≥ 30 mg/g, por mais de 3 meses.

## Regras por faixa de TFG (PCDT de DM2, 2026)

- Metformina: não usar mais de 1 g/dia com TFG de 30 a 45; contraindicada e suspensa com TFG < 30.
- Sulfonilureias: contraindicadas com TFG < 30; a gliclazida MR pode ser considerada com muita cautela e em doses reduzidas.
- Dapagliflozina: limite de TFG para início > 25.
- TFG < 25 (estágios 4 e 5): suspender metformina, secretagogos e dapagliflozina, manter insulinoterapia exclusiva e encaminhar.

## Medicamentos da REMUME

49 registros transcritos do Guia Farmacêutico de Consulta Rápida da SMS/SP (junho de 2025): cada um traz a coluna do guia em que o texto aparece (contraindicação ou precaução) e a página. Só dois textos citam limite numérico de depuração de creatinina (ibuprofeno, < 30; nitrofurantoína, < 60); nesses a linha é destacada quando a TFGe está abaixo do limite.

## Decisões de implementação (não vêm das fontes)

- **Equação principal:** a de 2021, sem raça. O PCDT imprime a de 2009; as duas são mostradas.
- **Arredondamento:** categorias e regras usam a TFGe arredondada para inteiro.
- **Transcrição do guia:** corrigidos erros de digitação e hifenização do original; apresentações do mesmo fármaco com texto idêntico foram unidas. Menções que não são de função renal (suprarrenal, cálculos renais, infecções renais como indicação, efeitos adversos) ficaram de fora, assim como injetáveis de uso em serviço.
- **Depuração de creatinina × TFGe:** o guia cita depuração de creatinina; o destaque compara com a TFGe, que não é a mesma medida.
- **"Apêndice D":** o guia remete a um apêndice de ajuste renal que não consta do arquivo publicado.
- **Ausência na lista:** significa só que o guia não menciona o rim para aquele medicamento.
- **Limites de conferência:** creatinina de 0,2 a 15 mg/dL gera apenas aviso.

## Testes

```
node --test testes/funcao-renal.teste.js
node testes/funcao-renal-navegador.teste.js
```

## Fontes

- Inker LA, et al. New creatinine- and cystatin C-based equations to estimate GFR without race. N Engl J Med. 2021;385(19):1737-1749 (coeficientes conferidos com o pacote preventr 0.12.2; o artigo não foi lido no original).
- Ministério da Saúde. PCDT de Diabete Melito Tipo 2. Portaria SCTIE/MS nº 13, de 21 de fevereiro de 2026.
- SMS/SP. Guia Farmacêutico de Consulta Rápida. Junho de 2025.
- Rached FH, et al. Diretriz Brasileira de Dislipidemias e Prevenção da Aterosclerose – 2025. Tabela 4.7.
- OPAS. Via clínica padrão HEARTS 2.0.

## Uso dentro da Evolução clínica

Quando a página é aberta pela Evolução clínica (`#evolucao` no endereço), aparece o botão "Inserir na evolução", que envia o texto do resultado à página que a abriu. Nada é gravado nem transmitido pela rede.
