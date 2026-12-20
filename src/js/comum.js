// Funções usadas por mais de uma página. Os dados vêm de data/entradas.js.
const { entradas, artigos, categorias, situacoes, status, tons } = window.DIARIO;

const DIA = 86400000;
const $ = (seletor) => document.querySelector(seletor);
const escapar = (t) =>
  String(t).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// Datas tratadas em UTC para não mudar de dia conforme o fuso.
const lerData = (iso) => new Date(`${iso}T00:00:00Z`);
const formatar = (iso, opcoes) => lerData(iso).toLocaleDateString("pt-BR", { timeZone: "UTC", ...opcoes });
const dataLonga = (iso) => formatar(iso, { day: "numeric", month: "long", year: "numeric" });
const dataCurta = (iso) => formatar(iso, { day: "numeric", month: "short" }).replace(" de ", " ").replace(".", "");
const diaDaSemana = (iso) => formatar(iso, { weekday: "long" });
const nomeDoMes = (aaaamm) => formatar(`${aaaamm}-01`, { month: "long", year: "numeric" });
const numero = (n) => n.toLocaleString("pt-BR");
const plural = (n, um, varios) => `${numero(n)} ${n === 1 ? um : varios}`;

const simplificar = (t) => t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();

const agora = new Date();
const hoje = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");

const linkEntrada = (id) => `entrada.html?dia=${encodeURIComponent(id)}`;
const tituloEntrada = (e) => e.titulo || `${dataLonga(e.data)}`;
const listaCategorias = (e) => e.categorias.map((c) => categorias[c] || c).join(", ");

const tomEntrada = (e) =>
  `tom-${Object.keys(tons).find((t) => tons[t].includes(e.categorias[0])) || "lilas"}`;

// Artigos
const linkArtigo = (id) => `artigo.html?id=${encodeURIComponent(id)}`;
const etiquetaSituacao = (a) =>
  !a.situacao ? "<span></span>" : `<span class="etiqueta ${{ "para ler": "tom-rosa", lendo: "forte", lido: "tom-menta" }[a.situacao]}">${escapar(situacoes[a.situacao])}</span>`;
const referencia = (a, comAno = false) => [a.autores, a.publicacao, comAno && a.ano].filter(Boolean).join(" · ");
// Cada tema tem sempre a mesma cor, em todos os artigos.
const temas = [...new Set(artigos.flatMap((a) => a.temas))].sort((a, b) => a.localeCompare(b, "pt-BR"));
const coresDestaque = ["rosa", "menta", "azul", "pessego", "lilas"];
const corDestaque = (i) => `tom-${coresDestaque[i % coresDestaque.length]}`;
const tomTema = (t) => corDestaque(temas.indexOf(t));
const chipsTemas = (a) =>
  a.temas.length ? `<span class="chips">${a.temas.map((t) => `<span class="${tomTema(t)}">${escapar(t)}</span>`).join("")}</span>` : "";

// Sete quadradinhos, de domingo a sábado: este dia e os outros dias da semana com entrada.
const diasComEntrada = new Set(entradas.map((e) => e.data));
function semana(iso) {
  const data = lerData(iso);
  let html = "";
  for (let d = 0; d < 7; d++) {
    const dia = new Date(+data + (d - data.getUTCDay()) * DIA).toISOString().slice(0, 10);
    html += `<i class="${dia === iso ? "este" : diasComEntrada.has(dia) ? "tem" : ""}"></i>`;
  }
  return `<span class="semana" aria-hidden="true">${html}</span>`;
}

// Humor do dia: emoji opcional. As palavras, quando existem, aparecem ao passar o mouse.
const humorEntrada = (e) =>
  e.humor
    ? `<span class="humor" role="img" title="${escapar(e.humorTexto || "Humor do dia")}" aria-label="Humor do dia: ${escapar(`${e.humor} ${e.humorTexto}`.trim())}">${escapar(e.humor)}</span>`
    : "";

const chipsEntrada = (e, limite = Infinity) => {
  const nome = (c) => escapar(categorias[c] || c);
  const resto = e.categorias.slice(limite).map(nome);
  return `<span class="chips">${e.categorias.slice(0, limite).map((c) => `<span>${nome(c)}</span>`).join("")}${
    resto.length ? `<span title="${resto.join(", ")}">+${resto.length}</span>` : ""}</span>`;
};

// Card de um dia do diário. "resumo" já vem como HTML seguro.
function cardEntrada(e, { resumo = escapar(e.resumo), destaque = false, ordem = 0 } = {}) {
  return `<li class="card ${tomEntrada(e)}${destaque ? " destaque" : ""}" style="--ordem:${ordem}"><a href="${linkEntrada(e.id)}">
    <div class="card-topo">
      <h3 class="dia"><b>${Number(e.data.slice(8))}</b><span><span class="mes-curto">${formatar(e.data, { month: "long" })}</span>${diaDaSemana(e.data)}</span></h3>
      <span class="canto">${humorEntrada(e)}${semana(e.data)}</span>
    </div>
    <div class="card-corpo">
      ${e.titulo ? `<h4>${escapar(e.titulo)}</h4>` : ""}
      <p>${resumo}</p>
      ${chipsEntrada(e, 2)}
      <div class="card-base"><span>${e.minutos} min de leitura</span><span class="seta" aria-hidden="true">→</span></div>
    </div>
  </a></li>`;
}
