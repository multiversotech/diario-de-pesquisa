# ✍🏽 Diário de pesquisa

Diário aberto da minha primeira pesquisa científica: leituras, decisões, dúvidas, erros e descobertas, um dia de cada vez.

Sou a Mariana Sena, estudo Ciência da Computação no CEUB e pesquiso se dá para perceber uma ameaça cibernética cedo, antes que ela vire um incidente. A documentação e as decisões da pesquisa ficam no [repositório do projeto](https://github.com/mariisena/pic_pibic_deteccao_ameacas_ia).

## O que tem aqui

- **Diário:** uma entrada para cada dia dedicado à pesquisa, com a minha nota pessoal e o registro técnico.
- **Acompanhamento:** as bases em que busquei, os números da triagem e a tabela com os artigos incluídos e em dúvida.
- **Sobre:** quem escreve e por que o diário é aberto.

> A triagem dos artigos é preliminar: foi feita com apoio de inteligência artificial e ainda depende da minha validação.

## Como ver o site no computador

1. Instale o [Node.js](https://nodejs.org). Não é preciso instalar mais nada.
2. Na pasta do projeto, rode `node gerar.js`.
3. Abra `src/index.html` no navegador.

Rode `node gerar.js` de novo sempre que mudar uma entrada, um artigo ou os dados. Os arquivos gerados, em `src/data/`, não vão para o GitHub.

## Como escrever uma entrada

1. Rode `node scripts/nova-entrada.js` para criar a entrada de hoje a partir do [modelo](entradas/_modelo.md). Para outro dia, informe a data: `node scripts/nova-entrada.js 2026-12-19`.
2. Escreva em Markdown no arquivo criado em `entradas/`.
3. Rode `node gerar.js` e confira o resultado.

Alguns detalhes úteis:

- **Categorias e status:** seguem os [metadados da pesquisa](docs/metadados.md).
- **Título (opcional):** acrescente `title: Meu título` aos metadados.
- **Humor do dia (opcional):** preencha `humor` com um emoji e, se quiser, algumas palavras, como `humor: 🤡 teste de paciência`.
- **Links:** nas entradas, um link como `/docs/arquivo.md` aponta para o repositório do projeto.
- **Diagramas Mermaid:** precisam de um desenho em SVG. Exporte em [mermaid.live](https://mermaid.live) e salve como `entradas/diagramas/2026-12-19-1.svg` (data da entrada e número do diagrama).
- **Arquivos que começam com `_`:** não aparecem no site.

## Como atualizar a triagem

A tabela de artigos vem da planilha [`dados/triagem.xlsx`](dados/triagem.xlsx). Para acompanhar a leitura, preencha estas três colunas, salve e rode `node gerar.js`:

| Coluna | O que escrever |
|---|---|
| `Lido` | `sim` ou `x`. Em branco, conta como não lido. |
| `Status` | Texto livre, como `identificação`, `triagem` ou `elegibilidade`. Em branco, aparece um traço. |
| `Justificativa da elegibilidade` | Por que o artigo entra ou não no trabalho, depois da leitura. |

Os excluídos só aparecem no site se estiverem marcados como lidos ou tiverem a minha justificativa.

Os números do topo da página ficam em [`dados/registros-bibliograficos.json`](dados/registros-bibliograficos.json): bases, etapas, decisões e prioridades. Ao mudar algum, ajuste também `atualizadoEm`. Se o total de incluídos ou em dúvida não bater com o da planilha, o comando avisa.

<details>
<summary>Regras para trocar ou acrescentar planilhas</summary>

- O arquivo pode ser `.xlsx` ou `.csv` e precisa ter as colunas `Título` e `Decisão`.
- Também são usadas, quando existem: `Nº`, `Autores`, `Ano`, `Prioridade de leitura`, `Critérios`, `Eixos temáticos`, `Relevância temática`, `Importância científica`, `Justificativa`, `DOI` e `Link`.
- Se houver mais de uma planilha em `dados/`, elas são juntadas sem repetir registros.
- Planilhas com “amostra” no nome só são usadas enquanto não houver outra.
- Os números em `duplicatasRemovidas`, em `registros-bibliograficos.json`, não entram na tabela.

</details>

## Como anotar um artigo (opcional)

1. Rode `node scripts/novo-artigo.js "Título do artigo"`, com o título igual ao da planilha.
2. Escreva o que quiser, como quiser, no arquivo criado em `artigos/`. Não há partes obrigatórias.
3. Rode `node gerar.js`. O link “Ver minhas anotações” aparece na linha do artigo, na tabela.

Nos metadados, só o `titulo` é obrigatório. A `situacao` pode ser `para ler`, `lendo` ou `lido`, e também dá para usar `temas`, `autores`, `ano`, `publicacao` e `link`. Com `rascunho: sim`, o artigo não aparece no site, mas o arquivo continua visível no GitHub.

## Como o projeto está organizado

| Caminho | O que tem |
|---|---|
| `entradas/` | Entradas do diário e desenhos dos diagramas |
| `artigos/` | Anotações dos artigos |
| `dados/` | Planilha da triagem e números da página Acompanhamento |
| `docs/metadados.md` | Regras dos metadados |
| `src/` | Site: páginas, estilos e scripts |
| `gerar.js` e `scripts/` | Programas que geram os dados do site e criam entradas e artigos |
| `rascunho-anterior/` | Versões antigas do site e dos textos |

## Licença

[MIT](LICENSE), Multiverso Tech.
