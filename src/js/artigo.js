// Anotações de um artigo: artigo.html?id=nome-do-arquivo
const id = new URLSearchParams(location.search).get("id");
const artigo = artigos.find((a) => a.id === id);

if (!artigo) {
  $("#artigo").innerHTML = `<header class="capa"><div class="wrap"><h1>Artigo não encontrado</h1>
    <p>Não existe artigo para esse endereço. <a href="acompanhamento.html#triagem">Ver todos os artigos</a></p></div></header>`;
} else {
  const a = artigo;
  document.title = `${a.titulo} · Diário de pesquisa`;
  const bloco = (titulo, itens) =>
    itens.length ? `<h2>${titulo}</h2><ul>${itens.map((i) => `<li>${i}</li>`).join("")}</ul>` : "";
  // Os temas já aparecem no topo; sozinhos, não justificam a lateral.
  const lateral = a.secoes.length < 2 && !a.link ? "" : [
    a.secoes.length > 1 ? bloco("Nesta página", a.secoes.map((s) => `<a href="#${s.id}">${escapar(s.texto)}</a>`)) : "",
    bloco("Temas", a.temas.map(escapar)),
    bloco("Artigo original", a.link ? [`<a href="${escapar(a.link)}">Abrir o artigo</a>`] : []),
  ].join("");

  $("#artigo").innerHTML = `
    <header class="capa"><div class="wrap">
      <a class="voltar" href="acompanhamento.html#triagem">← Voltar</a>
      <h1 class="titulo-artigo">${escapar(a.titulo)}</h1>
      ${referencia(a, true) ? `<p>${escapar(referencia(a, true))}</p>` : ""}
      <div class="capa-base">${etiquetaSituacao(a)}${chipsTemas(a)}</div>
    </div></header>
    <div class="wrap${lateral ? " leitura" : ""}">
      <article class="ficha">
        <div class="painel texto nota">${a.html || "<p>Ainda não escrevi sobre este artigo.</p>"}</div>
      </article>
      ${lateral ? `<aside class="lateral" aria-label="Sobre este artigo">${lateral}</aside>` : ""}
    </div>`;

  // Cada título ganha um marca-texto de cor diferente.
  document.querySelectorAll(".ficha h2").forEach((titulo, i) => {
    titulo.className = corDestaque(i);
    titulo.innerHTML = `<span>${titulo.innerHTML}</span>`;
  });
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}
