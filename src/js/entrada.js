// Leitura de uma entrada: entrada.html?dia=2026-12-18
const dia = new URLSearchParams(location.search).get("dia");
const posicao = entradas.findIndex((e) => e.id === dia);
const entrada = entradas[posicao];

if (!entrada) {
  $("#entrada").innerHTML = `<header class="capa"><div class="wrap"><h1>Entrada não encontrada</h1>
    <p>Não existe entrada para esse endereço. <a href="diario.html">Ver todas as entradas</a></p></div></header>`;
} else {
  const e = entrada;
  document.title = `${tituloEntrada(e)} · Diário de pesquisa`;

  const secoes = e.secoes.length > 2
    ? `<h2>Nesta entrada</h2><ul>${e.secoes.map((s) => `<li><a href="#${s.id}">${escapar(s.texto)}</a></li>`).join("")}</ul>`
    : "";
  const bloco = (titulo, itens) =>
    itens.length ? `<h2>${titulo}</h2><ul>${itens.map((i) => `<li>${i}</li>`).join("")}</ul>` : "";
  const filtro = (campo, valor, rotulo) => `<a href="diario.html?${campo}=${encodeURIComponent(valor)}">${escapar(rotulo)}</a>`;

  // "Anterior" e "seguinte" seguem a ordem do calendário; a lista vem da mais nova para a mais antiga.
  const anterior = entradas[posicao + 1];
  const seguinte = entradas[posicao - 1];

  $("#entrada").innerHTML = `
    <header class="capa"><div class="wrap">
      <a class="voltar" href="diario.html">← Voltar</a>
      <h1>${escapar(tituloEntrada(e))} ${humorEntrada(e)}</h1>
      <p class="detalhe">${e.titulo ? `${dataLonga(e.data)}, ` : ""}${diaDaSemana(e.data)}. ${e.minutos} min de leitura. ${escapar(status[e.status] || "")}.${e.humorTexto ? ` Humor do dia: ${escapar(e.humorTexto)}.` : ""}</p>
      <div class="capa-base ${tomEntrada(e)}">${chipsEntrada(e)}${semana(e.data)}</div>
    </div></header>
    <div class="wrap leitura">
      <article>
        ${e.nota ? `<div class="texto nota painel">${e.nota}</div>` : ""}
        ${e.conteudo ? `<div class="texto">${e.conteudo}</div>` : ""}
        ${e.revisao ? `<details class="revisao"><summary>Revisão deste registro</summary><div class="texto">${e.revisao}</div></details>` : ""}
        <nav class="vizinhas" aria-label="Outras entradas">
          ${anterior ? `<a href="${linkEntrada(anterior.id)}">← ${dataLonga(anterior.data)}</a>` : ""}
          ${seguinte ? `<a class="depois" href="${linkEntrada(seguinte.id)}">${dataLonga(seguinte.data)} →</a>` : ""}
        </nav>
      </article>
      <aside class="lateral" aria-label="Sobre esta entrada">
        ${secoes}
        ${bloco("Categorias", e.categorias.map((c) => filtro("categoria", c, categorias[c] || c)))}
        ${bloco("Tags", e.tags.map((t) => filtro("q", t, t)))}
        ${bloco("Revisado por", e.revisores.map(escapar))}
        ${bloco("Registro", e.registro ? [escapar(e.registro)] : [])}
      </aside>
    </div>`;

  // Colunas com textos longos ficam mais largas; a tabela rola para o lado se não couber.
  for (const tabela of document.querySelectorAll(".tabela table")) {
    [...tabela.rows[0].cells].forEach((titulo, coluna) => {
      const maior = Math.max(...[...tabela.rows].map((linha) => linha.cells[coluna].textContent.length));
      if (maior > 600) titulo.classList.add("muito-longa");
      else if (maior > 140) titulo.classList.add("longa");
    });
  }

  // O conteúdo só existe agora, então a âncora do endereço precisa ser aplicada aqui.
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
