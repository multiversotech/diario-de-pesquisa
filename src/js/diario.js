// Lista de entradas com busca e filtros. Os filtros ficam no endereço da página.
const busca = $("#busca");
const filtroCategoria = $("#categoria");
const limpar = $("#limpar");

const usados = (campo) => new Set(entradas.flatMap((e) => e[campo]));

for (const c of Object.keys(categorias).filter((k) => usados("categorias").has(k))) {
  filtroCategoria.add(new Option(categorias[c], c));
}

const parametros = new URLSearchParams(location.search);
busca.value = parametros.get("q") || "";
filtroCategoria.value = parametros.get("categoria") || "";
// Um valor desconhecido no endereço deixaria o campo em branco.
if (filtroCategoria.selectedIndex < 0) filtroCategoria.value = "";

const indice = new Map(
  entradas.map((e) => [e.id, simplificar([tituloEntrada(e), e.texto, e.tags.join(" "), listaCategorias(e)].join(" "))]),
);

// Mostra o trecho em que o termo aparece, com destaque.
function trecho(e, termo) {
  // Normaliza letra por letra para que as posições batam com o texto original.
  const posicao = [...e.texto.normalize("NFC")].map((c) => simplificar(c)[0] || " ").join("").indexOf(termo);
  if (posicao < 0) return escapar(e.resumo);
  const letras = [...e.texto.normalize("NFC")];
  const parte = (a, b) => escapar(letras.slice(a, b).join(""));
  // Recua e avança até um espaço, para não cortar palavras.
  let de = Math.max(0, posicao - 90);
  while (de > 0 && letras[de - 1] !== " ") de--;
  const fim = posicao + termo.length;
  let ate = Math.min(letras.length, fim + 130);
  while (ate < letras.length && letras[ate] !== " ") ate++;
  return `${de ? "…" : ""}${parte(de, posicao)}<mark>${parte(posicao, fim)}</mark>${parte(fim, ate)}${ate < letras.length ? "…" : ""}`;
}

function mostrar() {
  const termo = simplificar(busca.value.trim());
  const achadas = entradas.filter(
    (e) =>
      (!filtroCategoria.value || e.categorias.includes(filtroCategoria.value)) &&
      termo.split(/\s+/).every((p) => indice.get(e.id).includes(p)),
  );

  const meses = Map.groupBy
    ? Map.groupBy(achadas, (e) => e.data.slice(0, 7))
    : achadas.reduce((m, e) => m.set(e.data.slice(0, 7), [...(m.get(e.data.slice(0, 7)) || []), e]), new Map());
  $("#lista").innerHTML = [...meses]
    .map(([mes, lista]) => `<h2 class="mes">${nomeDoMes(mes)}</h2><ul class="cards">${lista
      .map((e, ordem) => cardEntrada(e, termo ? { resumo: trecho(e, termo) } : { ordem: Math.min(ordem, 8) }))
      .join("")}</ul>`)
    .join("") || `<p class="vazio">Nenhuma entrada com esses filtros. Tente outra palavra ou limpe os filtros.</p>`;

  const filtrando = Boolean(termo || filtroCategoria.value);
  $("#contagem").textContent = filtrando
    ? `${numero(achadas.length)} de ${plural(entradas.length, "entrada", "entradas")}`
    : plural(entradas.length, "entrada", "entradas");
  limpar.hidden = !filtrando;

  const novo = new URLSearchParams();
  if (busca.value.trim()) novo.set("q", busca.value.trim());
  if (filtroCategoria.value) novo.set("categoria", filtroCategoria.value);
  try {
    history.replaceState(null, "", novo.size ? `?${novo}` : location.pathname);
  } catch {}
}

busca.addEventListener("input", mostrar);
filtroCategoria.addEventListener("change", mostrar);
limpar.addEventListener("click", () => {
  busca.value = filtroCategoria.value = "";
  mostrar();
  busca.focus();
});

// Grade ou lista empilhada. A escolha fica guardada neste navegador.
const botoesVista = document.querySelectorAll("#vista button");
function mudarVista(vista) {
  $("#lista").classList.toggle("empilhada", vista === "lista");
  for (const b of botoesVista) b.setAttribute("aria-pressed", b.dataset.vista === vista);
}
for (const b of botoesVista) {
  b.addEventListener("click", () => {
    mudarVista(b.dataset.vista);
    try {
      localStorage.setItem("diario-vista", b.dataset.vista);
    } catch {}
  });
}
try {
  if (localStorage.getItem("diario-vista") === "lista") mudarVista("lista");
} catch {}
mostrar();
