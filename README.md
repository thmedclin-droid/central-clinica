# Central Clínica | Dr. Túlio Castro

Portal de calculadoras, fluxogramas e ferramentas de decisão clínica.
HTML, CSS e JavaScript puros: sem servidor, sem login, sem dependências externas.

## Privacidade

- Todos os cálculos ocorrem no navegador.
- Nenhum dado é armazenado (sem cookies, sem localStorage) nem transmitido
  (a política de segurança das páginas bloqueia conexões de saída).
- Sem fontes, scripts ou estatísticas de terceiros.

## Estrutura

| Caminho | Função |
|---|---|
| `index.html` | Portal |
| `ferramentas.js` | Cadastro das ferramentas (única lista a editar) |
| `ferramentas/<id>/` | Uma pasta por ferramenta |
| `ferramentas/_modelo/` | Modelo para novas ferramentas |
| `css/base.css` | Identidade visual compartilhada |
| `sw.js`, `manifest.webmanifest` | Uso sem conexão e instalação como aplicativo |
| `scripts/gerar-offline.sh` | Gera o pacote offline (.zip) |
| `testes/` | Testes automatizados |

## Adicionar uma ferramenta

1. Copiar `ferramentas/_modelo` para `ferramentas/<id>`.
2. Inserir o conteúdo em `index.html` e a lógica em `ferramenta.js`,
   preservando fórmulas, referências e regras clínicas do original.
3. Acrescentar o bloco correspondente em `ferramentas.js` com `status: "disponivel"`.
4. Listar os arquivos da pasta em `arquivos` (uso sem conexão).
5. Rodar os testes.

O endereço do portal não muda; quem já o tem nos favoritos recebe a atualização
na visita seguinte.

## Publicação no GitHub Pages (somente após autorização)

1. Criar o repositório no GitHub e enviar a branch `main`.
2. Em Settings → Pages: Source = "Deploy from a branch", branch `main`, pasta `/ (root)`.
3. Endereço: `https://<usuario>.github.io/<repositorio>/`.

Observação: no plano gratuito do GitHub, o Pages exige repositório público
(o código fica visível; não há dados de pacientes nele). Repositório privado
com Pages requer plano pago. As páginas trazem `noindex` para não aparecer em buscadores.

## Versão offline

- **Pelo navegador:** após a primeira visita ao endereço publicado, o portal
  abre mesmo sem conexão.
- **Por arquivo:** `./scripts/gerar-offline.sh` gera `central-clinica-offline.zip`;
  descompactar e abrir `index.html`.

## Origem das ferramentas

As três ferramentas vieram do pacote `Central_Clinica_GitHub.zip` e foram mantidas como recebidas. Alterações feitas na integração:

- Link de retorno apontando para o portal (`../../index.html`).
- Calculadora nutrológica: módulos ES (`.mjs`) convertidos em scripts clássicos para abrir também como arquivo local; nenhuma fórmula, limite ou texto foi alterado, e os 10 testes originais passam (`node --test testes/nutrologia.teste.js`).
- Calculadora nutrológica: o campo de IMC de referência saiu das configurações avançadas e passou a aparecer como "IMC alvo", com atalhos (21, 22, 23, 25). Fórmulas e faixa permitida (18,5–30) inalteradas.
- Calculadora nutrológica: novo campo opcional "TMB pela bioimpedância" (600–4.000 kcal/dia). Preenchido, substitui Mifflin–St Jeor no GET e no VET; em branco, o cálculo é o original. Os limites de segurança (piso energético e déficit máximo) continuam valendo.
- Calculadora nutrológica: novo campo "Superávit energético · hipertrofia" (0–20% acima do GET, atalhos +5/+10/+15%), excludente com o déficit. Com superávit zero, o cálculo é o original.
- Calculadora nutrológica: limite de proteína ampliado de 1,8 para 2,2 g/kg (aviso acima de 1,8). O teste original que recusava 2,1 g/kg passou a recusar 2,3.
- Pediatria e menopausa: acrescentada política de segurança que bloqueia conexões de saída.
- Identidade do portal: monograma "TC" em laranja (cor da equipe) e nome "Dr. Túlio Castro" no cabeçalho. A logo do consultório (`assets/logo/logo.png`, arquivo original intacto) aparece só no cabeçalho da calculadora nutrológica.

## Testes

```
node --test testes/nutrologia.teste.js
node testes/portal.teste.js
node testes/ferramentas.teste.js
node --test testes/hidratacao.teste.js
node testes/hidratacao-navegador.teste.js
node --test testes/antibioticos.teste.js
node testes/antibioticos-navegador.teste.js
node --test testes/pre-natal.teste.js
node testes/pre-natal-navegador.teste.js
node --test testes/insulinizacao.teste.js
node testes/insulinizacao-navegador.teste.js
node --test testes/risco-cardiovascular.teste.js
node testes/risco-cardiovascular-navegador.teste.js
node --test testes/funcao-renal.teste.js
node testes/funcao-renal-navegador.teste.js
node --test testes/puericultura.teste.js
node testes/puericultura-navegador.teste.js
node --test testes/evolucao-clinica.teste.js
node testes/evolucao-clinica-navegador.teste.js
node --test testes/evolucao-metabolica.teste.js
node testes/evolucao-metabolica-navegador.teste.js
node --test testes/anticoncepcao.teste.js
node testes/anticoncepcao-navegador.teste.js
```

## Pendências

- Nenhuma. Portal publicado em https://thmedclin-droid.github.io/central-clinica/

## Regras para o texto que vai ao prontuário

Valem para todas as ferramentas, inclusive as novas:

- Sem cabeçalho ou título da calculadora no texto enviado à evolução (o prontuário já identifica a consulta).
- Só entra o que foi preenchido; campo em branco não gera linha nem "NÃO CALCULADO".
- Sem frases de sugestão ou instrução ("a confirmar", "considerar", "informe…"); a dose que entra é a prescrita (digitada), não a sugerida.
- Conduta direta, em primeira pessoa, sem repetir o resultado que já está na evolução.
