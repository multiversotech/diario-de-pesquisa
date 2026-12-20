// Página inicial: contadores, mapa de calor e carrossel das últimas entradas.

const porDia = {};
for (const e of entradas) (porDia[e.data] ??= []).push(e);
const diaMenos = (n) => new Date(+lerData(hoje) - n * DIA).toISOString().slice(0, 10);

// Contadores. A sequência continua valendo se a entrada de hoje ainda não foi escrita.
let sequencia = 0;
for (let n = porDia[hoje] ? 0 : 1; porDia[diaMenos(n)]; n++) sequencia++;
const domingo = diaMenos(lerData(hoje).getUTCDay());
const contar = (id, n, um, varios) => {
  $(id).textContent = numero(n);
  $(`${id} + span`).textContent = n === 1 ? um : varios;
};
contar("#sStreak", sequencia, "dia seguido", "dias seguidos");
contar("#sWeek", entradas.filter((e) => e.data >= domingo && e.data <= hoje).length, "entrada nesta semana", "entradas nesta semana");
contar("#sAll", entradas.length, "entrada no total", "entradas no total");

// Mapa de calor: cada coluna é uma semana (de domingo a sábado), terminando hoje.
const SEMANAS = 26;
const totalDias = (SEMANAS - 1) * 7 + lerData(hoje).getUTCDay();
let quadrados = "";
for (let n = totalDias; n >= 0; n--) {
  const iso = diaMenos(n);
  const doDia = porDia[iso] || [];
  const classe = n === 0 ? ' class="today"' : "";
  const humores = doDia.map((e) => escapar(`${e.humor} ${e.humorTexto}`.trim())).filter(Boolean).join(" ");
  const dica = `${dataLonga(iso)}: ${doDia.length ? plural(doDia.length, "entrada", "entradas") : "sem entrada"}${humores ? ` ${humores}` : ""}`;
  quadrados += doDia.length
    ? `<a${classe} data-n="${Math.min(4, doDia.length)}" href="${linkEntrada(doDia[0].id)}" title="${dica}" aria-label="${dica}"></a>`
    : `<i${classe} title="${dica}"></i>`;
}
$("#heat").innerHTML = quadrados;
$("#hFrom").textContent = dataCurta(diaMenos(totalDias));

// Carrossel com as três últimas entradas.
const carrossel = $("#recentes");
const recentes = entradas.slice(0, 3);
carrossel.innerHTML = recentes.map((e) => cardEntrada(e, { destaque: true })).join("");
$("#pontos").innerHTML = recentes.map((e) => `<button type="button" aria-label="Mostrar ${dataLonga(e.data)}"></button>`).join("");
$("#passar").hidden = recentes.length < 2;

const pontos = [...$("#pontos").children];
const passo = () => (recentes.length > 1 ? carrossel.children[1].offsetLeft - carrossel.children[0].offsetLeft : 1);
const atual = () => Math.round(carrossel.scrollLeft / passo());
const semMovimento = matchMedia("(prefers-reduced-motion: reduce)");
function irPara(i) {
  const alvo = (i + recentes.length) % recentes.length;
  carrossel.scrollTo({ left: alvo * passo(), behavior: semMovimento.matches ? "instant" : "smooth" });
}
function marcar() {
  const i = atual();
  pontos.forEach((p, n) => (n === i ? p.setAttribute("aria-current", "true") : p.removeAttribute("aria-current")));
}

pontos.forEach((p, i) => p.addEventListener("click", () => irPara(i)));
$("#anterior").addEventListener("click", () => irPara(atual() - 1));
$("#proxima").addEventListener("click", () => irPara(atual() + 1));
carrossel.addEventListener("scroll", marcar, { passive: true });
marcar();
