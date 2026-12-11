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
| `assets/logo/` | Logo oficial (arquivo original, sem alterações) |
| `scripts/gerar-offline.sh` | Gera o pacote offline (.zip) |
| `testes/` | Testes automatizados |

## Adicionar uma ferramenta

1. Copiar `ferramentas/_modelo` para `ferramentas/<id>`.
2. Inserir o conteúdo em `index.html` e a lógica em `ferramenta.js`,
   preservando fórmulas, referências e regras clínicas do original.
3. Acrescentar o bloco correspondente em `ferramentas.js` com `status: "disponivel"`.
4. Rodar `node testes/portal.teste.js`.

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

## Pendências

- Logo oficial: aguardando o arquivo original. O ícone "CC" é provisório.
- Três ferramentas iniciais: aguardando os arquivos originais.
