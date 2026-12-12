# Antibióticos em pediatria

Calculadora de apoio à prescrição na atenção primária: sugere esquemas por diagnóstico e calcula dose e volume por peso. É um único arquivo, `index.html`, com CSS e JavaScript embutidos; abre direto do arquivo, sem internet.

As condutas são **sugestões transcritas dos documentos citados**, com a fonte e a página ao lado de cada esquema. A decisão é do médico. Nenhuma dose, intervalo, duração ou teto foi estimado.

## Privacidade

Nada é salvo, enviado ou registrado: sem backend, cookies, analytics ou armazenamento local, e com conexões de saída bloqueadas (`connect-src 'none'`). A página não pede o nome da criança.

## Modos

- **Por diagnóstico:** otite média aguda, faringoamigdalite estreptocócica, rinossinusite aguda bacteriana, pneumonia adquirida na comunidade (ambulatorial), infecção do trato urinário, impetigo, celulite e erisipela. Mostra quando tratar, sinais de alerta e os esquemas do documento.
- **Por medicamento:** cálculo livre com a faixa do quadro "Posologia em pediatria" do guia para a atenção primária.

## Cálculo

| Resultado | Fórmula |
|---|---|
| Dose diária (mg) | peso × dose (mg/kg/dia) |
| Dose por tomada (mg) | dose diária ÷ tomadas por dia, limitada ao teto por tomada ou por dia do documento |
| Volume por tomada (mL) | dose por tomada ÷ concentração (mg/mL) |
| Volume arredondado | múltiplo de 0,5 mL mais próximo (mínimo 0,5 mL); opcional |
| Dose real (mg/kg/dia) | volume usado × concentração × tomadas ÷ peso |
| Volume total (mL) | volume por tomada × tomadas × dias |
| Frascos | volume total ÷ volume do frasco, arredondado para cima |

Associações: amoxicilina + clavulanato é calculada pelo componente amoxicilina; sulfametoxazol + trimetoprima, pela trimetoprima (8 mg/mL na suspensão 40 + 8 mg/mL).

Benzilpenicilina benzatina não é calculada por mg/kg: segue o peso (menos de 30 kg: 600.000 UI; mais de 30 kg: 1.200.000 UI). Com exatamente 30 kg o guia indica as duas doses, e a calculadora mostra "DADO A CONFIRMAR".

## Escolhas da calculadora (não vêm dos documentos)

- Quando o documento dá uma faixa, o campo de dose começa no **limite inferior**, com atalhos para os dois extremos.
- Quando o documento dá uma faixa de duração, o campo começa no **menor número de dias** (ou no valor indicado para menores de 2 anos, se a idade for informada).
- Concentrações iniciais: apresentações líquidas da REMUME do município de São Paulo. Sem apresentação líquida na REMUME, o campo fica em branco e o resultado sai em mg; quando a Rename 2024 tem suspensão, a concentração aparece como atalho.
- Cada esquema traz o selo "REMUME SP" ou "Fora da REMUME SP", e há um filtro para mostrar só o que consta da lista.
- O volume do frasco é digitado; as listas não o informam.
- A Rename lista a penicilina V em UI/mL e os documentos dão a dose em mg; a calculadora não converte.
- Doxiciclina, quinolonas e fosfomicina, citadas no guia, não foram incluídas.
- "40 mg/kg dividido 12/12h" (cefalexina na faringoamigdalite) e "30-40mg/kg, dividido 8/8h" (metronidazol) foram tratados como mg/kg/dia.

## Alertas

Dose ou duração digitada fora do documento; teto de dose aplicado ou ultrapassado pelo arredondamento; duração de 10 dias na otite em menores de 2 anos; menores de 6 meses com otite; menores de 2 meses com infecção urinária ou pneumonia; maiores de 5 anos com pneumonia.

## Testes

```bash
node --test testes/antibioticos.teste.js
```

```bash
node testes/antibioticos-navegador.teste.js
```

O primeiro lê os dados e o cálculo de dentro do `index.html` e confere contas feitas à mão, tetos, arredondamento, alertas, campos em branco e os valores transcritos. O segundo confere os mesmos casos na tela, os dois modos, o "limpar tudo" e a ausência de requisições externas, cookies e armazenamento. Pesos e idades são fictícios.

## Fontes

- **[A]** Antimicrobianos na prática clínica: um guia para profissionais da atenção primária. 1. ed. São Paulo: Hospital das Clínicas da FMUSP, 2024. Disponível no portal da Anvisa.
- **[B]** Sociedade Brasileira de Pediatria, Departamento Científico de Pneumologia. Abordagem diagnóstica e terapêutica das pneumonias adquiridas na comunidade não complicadas. Documento científico nº 08, fevereiro de 2022 (atualização julho de 2022).
- **[C]** Sociedade Brasileira de Pediatria, Departamento Científico de Nefrologia. Infecção do trato urinário em pediatria — existe consenso entre os consensos? Atualização 2021. Documento científico nº 7, setembro de 2021.
- **[D]** Sociedade Brasileira de Pediatria, Departamentos Científicos de Dermatologia e Infectologia. Infecções bacterianas superficiais cutâneas. Documento científico, dezembro de 2022.
- **[E]** Ministério da Saúde. Relação Nacional de Medicamentos Essenciais: Rename 2024.

- **[F]** Prefeitura de São Paulo, Secretaria Municipal da Saúde. Relação Municipal de Medicamentos (REMUME) — itens entregues à população. Atualizada em setembro de 2026.
- **[G]** Sociedade Brasileira de Cardiologia, Sociedade Brasileira de Pediatria e Sociedade Brasileira de Reumatologia. Diretrizes Brasileiras para o Diagnóstico, Tratamento e Prevenção da Febre Reumática. 2009 (Tabela 5).
- **[H]** Sociedade Brasileira de Pediatria. Antimicrobianos na prática clínica pediátrica — guia prático. Módulo B, fascículo XIV: Antibióticos em otorrinolaringologia pediátrica (gestão 2001–2003).
- **[I]** Shulman ST et al. Clinical Practice Guideline for the Diagnosis and Management of Group A Streptococcal Pharyngitis: 2012 Update by the IDSA. Clin Infect Dis, 2012.
- **[J]** Lieberthal AS et al. The Diagnosis and Management of Acute Otitis Media. American Academy of Pediatrics. Pediatrics 2013;131:e964–e999.

## Opções de 12/12 h

A dose diária é a mesma; muda o número de tomadas. Cada opção é um esquema à parte, com a sua fonte:

- Otite média aguda: amoxicilina 80–90 mg/kg/dia de 12/12 h [J]; amoxicilina 40–50 mg/kg/dia em duas ou três tomadas por 10 dias [H].
- Faringoamigdalite: amoxicilina 30–50 mg/kg/dia de 8/8 h ou 12/12 h por 10 dias [G]; amoxicilina 50 mg/kg 1 vez ao dia (máx. 1.000 mg) ou 25 mg/kg de 12/12 h (máx. 500 mg por tomada) por 10 dias [I].
- Rinossinusite: amoxicilina 40–50 mg/kg/dia em duas ou três doses por 7–10 dias [H].
- Pneumonia: amoxicilina de 8/8 h ou 12/12 h [B] (já existia).
- Amoxicilina + clavulanato permanece de 8/8 h: o esquema de 12/12 h de [J] usa formulação 14:1, que não consta da Rename nem da REMUME.
- [G], [H] e [J] não definem dose máxima pediátrica para esses esquemas; [H] é anterior ao guia [A].

## REMUME São Paulo (setembro de 2026)

| Medicamento | Consta | Apresentações |
|---|---|---|
| Amoxicilina | sim | 50 mg/mL pó para suspensão oral; 500 mg cápsula |
| Azitromicina | sim | 40 mg/mL suspensão oral; 500 mg comprimido |
| Benzilpenicilina benzatina | sim | 600.000 UI e 1.200.000 UI |
| Cefalexina | sim | 50 mg/mL suspensão oral; 500 mg comprimido |
| Claritromicina | sim | 50 mg/mL pó para suspensão oral; 500 mg comprimido |
| Clindamicina | sim | 300 mg cápsula |
| Metronidazol | sim | benzoilmetronidazol 40 mg/mL (equivalente a 25 mg/mL de metronidazol) ou secnidazol 30 mg/mL; 250 mg comprimido |
| Nitrofurantoína | sim | 100 mg comprimido |
| Sulfametoxazol + trimetoprima | sim | 40 mg/mL + 8 mg/mL suspensão oral; 800 mg + 160 mg comprimido |
| Mupirocina 20 mg/g | restrito | unidades de referência (Hospital Dia, AMAE, AE, Centros de Exame da Mulher) |
| Amoxicilina + clavulanato, eritromicina, cefuroxima, cefaclor, penicilina V, ácido fusídico | não | — |

A lista muda ao longo do ano: ao sair uma nova edição, conferir esta tabela.
