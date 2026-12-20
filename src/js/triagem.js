// Tabela de artigos: leitura, prioridade, decisão e status. Os dados vêm de data/triagem.js.
const triagem = window.TRIAGEM || [];
if (triagem.length) {
  const POR_VEZ = 30;
  const decisoes = { incluido: ["Incluído", "tom-menta"], duvida: ["Em dúvida", "tom-ambar"], excluido: ["Excluído", "tom-rosa"] };
  const ordemDecisoes = Object.keys(decisoes);
  // O status é livre; as etapas da revisão têm ordem e cor próprias.
  const etapas = [[/identifica/, "tom-lilas"], [/triagem/, "tom-pessego"], [/elegib|elegivel/, "tom-azul"], [/inclu/, "tom-menta"], [/exclu/, "tom-rosa"]];
  const etapa = (s) => etapas.findIndex(([re]) => re.test(simplificar(s)));
  const pesoEtapa = (s) => (etapa(s) < 0 ? etapas.length : etapa(s));

  // Máxima, alta, média e baixa, nessa ordem; o que for diferente disso vem depois.
  const niveis = [[/max|urgent/, "tom-vermelho"], [/alta|high/, "tom-laranja"], [/media|moderad|medium/, "tom-amarelo"], [/baixa|low/, "tom-menta"]];
  const nivel = (p) => (p ? niveis.findIndex(([re]) => re.test(simplificar(p))) : 99);
  const pesoPrioridade = (p) => (nivel(p) < 0 ? 50 : nivel(p));

  const anotados = new Map(artigos.map((a) => [simplificar(a.titulo).trim(), a.id]));
  const linhas = triagem.map((a) => ({
    ...a,
    anotacao: anotados.get(simplificar(a.titulo).trim()),
    peso: pesoPrioridade(a.prioridade),
    codigosEixo: a.eixos.match(/E\d+/g) || [],
    indice: simplificar([a.n, a.titulo, a.autores, a.ano, a.justificativa, a.justificativaElegibilidade].join(" ")),
  }));

  const texto = (campo) => (a, b) => a[campo].localeCompare(b[campo], "pt-BR", { numeric: true });
  // Só entram as colunas que a planilha tem.
  const colunas = [
    { campo: "lido", nome: "Lido", comparar: (a, b) => b.lido - a.lido },
    { campo: "n", nome: "Nº", comparar: texto("n") },
    { campo: "titulo", nome: "Artigo", comparar: texto("titulo") },
    { campo: "ano", nome: "Ano", comparar: texto("ano") },
    { campo: "prioridade", nome: "Prioridade", comparar: (a, b) => a.peso - b.peso || texto("prioridade")(a, b) },
    { campo: "decisao", nome: "Decisão", comparar: (a, b) => ordemDecisoes.indexOf(a.decisao) - ordemDecisoes.indexOf(b.decisao) },
    { campo: "status", nome: "Status", comparar: (a, b) => pesoEtapa(a.status) - pesoEtapa(b.status) || texto("status")(a, b) },
  ].filter((c) => ["lido", "status"].includes(c.campo) || linhas.some((a) => a[c.campo]));

  const busca = $("#busca-triagem");
  const filtroLido = $("#lido-triagem");
  const filtroDecisao = $("#decisao-triagem");
  const filtroStatus = $("#status-triagem");
  const filtroPrioridade = $("#prioridade-triagem");
  const filtroEixo = $("#eixo-triagem");
  const limpar = $("#limpar-triagem");
  const filtros = [busca, filtroLido, filtroDecisao, filtroStatus, filtroPrioridade, filtroEixo];
  const nomesEixos = window.DIARIO.registros.eixos || {};
  const eixos = [...new Set(linhas.flatMap((a) => a.codigosEixo))].sort((a, b) => a.localeCompare(b, "pt-BR", { numeric: true }));
  for (const e of eixos) filtroEixo.add(new Option(nomesEixos[e] ? `${e}: ${nomesEixos[e]}` : e, e));
  filtroEixo.hidden = !eixos.length;
  for (const d of ordemDecisoes) if (linhas.some((a) => a.decisao === d)) filtroDecisao.add(new Option(`Decisão: ${decisoes[d][0].toLowerCase()}`, d));
  const todosStatus = [...new Set(linhas.map((a) => a.status).filter(Boolean))].sort((a, b) => pesoEtapa(a) - pesoEtapa(b) || a.localeCompare(b, "pt-BR"));
  for (const s of todosStatus) filtroStatus.add(new Option(`Status: ${s.toLowerCase()}`, s));
  filtroStatus.hidden = !todosStatus.length;
  const prioridades = [...new Set(linhas.map((a) => a.prioridade).filter(Boolean))].sort(
    (a, b) => pesoPrioridade(a) - pesoPrioridade(b) || a.localeCompare(b, "pt-BR", { numeric: true }),
  );
  for (const p of prioridades) filtroPrioridade.add(new Option(`Prioridade: ${p.toLowerCase()}`, p));
  filtroPrioridade.hidden = !prioridades.length;

  let ordem = { campo: prioridades.length ? "prioridade" : "decisao", sentido: 1 };
  let visiveis = POR_VEZ;
  const abertos = new Set();

  // Detalhes da triagem, mostrados ao abrir a linha.
  const estrelas = (v) => (/⭐/.test(v) ? `<span role="img" aria-label="${plural([...v].filter((c) => c === "⭐").length, "estrela", "estrelas")}">${escapar(v)}</span>` : escapar(v));
  const eixosComNome = (a) =>
    `<span class="chips">${a.codigosEixo.map((e) => `<span class="${corDestaque(eixos.indexOf(e))}">${escapar(nomesEixos[e] || e)}</span>`).join("")}</span>${
      /\(/.test(a.eixos) ? `<small>${escapar(a.eixos.slice(a.eixos.indexOf("(")))}</small>` : ""}`;
  function detalhes(a) {
    const itens = [
      ["Relevância temática", estrelas(a.relevancia)],
      ["Importância científica", estrelas(a.importancia)],
      ["Critérios", escapar(a.criterios)],
      ["Eixos temáticos", a.codigosEixo.length ? eixosComNome(a) : escapar(a.eixos)],
    ].filter(([, valor]) => valor);
    return `${a.justificativaElegibilidade ? `<h3>Minha justificativa</h3><p class="minha">${escapar(a.justificativaElegibilidade)}</p>` : ""}
      ${a.justificativa ? `<h3>Justificativa</h3><p>${escapar(a.justificativa)}</p>` : ""}
      <dl>${itens.map(([nome, valor]) => `<div><dt>${nome}</dt><dd>${valor}</dd></div>`).join("")}</dl>
      ${a.link ? `<a href="${escapar(a.link)}" target="_blank" rel="noopener">Abrir o artigo</a>` : ""}`;
  }

  const etiqueta = (classe, nome) => `<span class="etiqueta ${classe}">${escapar(nome)}</span>`;
  const celulas = {
    titulo: (a) => {
      return `<button type="button" class="abrir" aria-expanded="${abertos.has(a)}"><span>${escapar(a.titulo)}</span></button>${a.autores ? `<span class="autoria" title="${escapar(a.autores)}">${escapar(a.autores)}</span>` : ""}${
        a.anotacao ? `<a class="anotacao" href="${linkArtigo(a.anotacao)}">Ver minhas anotações</a>` : ""}`;
    },
    ano: (a) => escapar(a.ano),
    n: (a) => escapar(a.n),
    lido: (a) => `<span class="lido${a.lido ? " sim" : ""}" role="img" aria-label="${a.lido ? "Lido" : "Não lido"}" title="${a.lido ? "Lido" : "Não lido"}">${a.lido ? "✓" : ""}</span>`,
    prioridade: (a) => (a.prioridade ? etiqueta(niveis[nivel(a.prioridade)]?.[1] || "tom-lilas", a.prioridade) : ""),
    decisao: (a) => etiqueta(decisoes[a.decisao][1], decisoes[a.decisao][0]),
    status: (a) => (a.status ? etiqueta(etapas[etapa(a.status)]?.[1] || "tom-lilas", a.status) : `<span class="sem-status" title="Sem status ainda">—</span>`),
  };

  $("#cabecalho-triagem").innerHTML = colunas
    .map((c) => `<th scope="col" data-campo="${c.campo}"><button type="button">${c.nome}<span aria-hidden="true"></span></button></th>`)
    .join("");

  function mostrar() {
    const termos = simplificar(busca.value.trim()).split(/\s+/);
    const comparar = colunas.find((c) => c.campo === ordem.campo).comparar;
    const achados = linhas
      .filter(
        (a) =>
          (!filtroLido.value || a.lido === (filtroLido.value === "sim")) &&
          (!filtroDecisao.value || a.decisao === filtroDecisao.value) &&
          (!filtroStatus.value || a.status === filtroStatus.value) &&
          (!filtroPrioridade.value || a.prioridade === filtroPrioridade.value) &&
          (!filtroEixo.value || a.codigosEixo.includes(filtroEixo.value)) &&
          termos.every((t) => a.indice.includes(t)),
      )
      .sort((a, b) => {
        // Quem não tem o dado fica no fim nos dois sentidos.
        const vazio = ordem.campo === "lido" ? 0 : !a[ordem.campo] - !b[ordem.campo];
        return vazio || comparar(a, b) * ordem.sentido || a.titulo.localeCompare(b.titulo, "pt-BR");
      });

    $("#linhas-triagem").innerHTML =
      achados
        .slice(0, visiveis)
        .map((a) => `<tr class="linha${abertos.has(a) ? " aberta" : ""}" data-i="${linhas.indexOf(a)}">${colunas.map((c) => `<td class="col-${c.campo}">${celulas[c.campo](a)}</td>`).join("")}</tr>${
          abertos.has(a) ? `<tr class="detalhe"><td colspan="${colunas.length}">${detalhes(a)}</td></tr>` : ""}`)
        .join("") || `<tr><td class="vazio" colspan="${colunas.length}">Nenhum artigo com esses filtros. Tente outra palavra ou limpe os filtros.</td></tr>`;
    for (const th of document.querySelectorAll("#cabecalho-triagem th")) {
      if (th.dataset.campo === ordem.campo) th.setAttribute("aria-sort", ordem.sentido > 0 ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    }

    const filtrando = filtros.some((f) => f.value.trim());
    const total = plural(linhas.length, "artigo", "artigos");
    const lidos = plural(linhas.filter((a) => a.lido).length, "lido", "lidos");
    $("#contagem-triagem").textContent = filtrando ? `${numero(achados.length)} de ${total}` : `${total}, ${lidos}`;
    limpar.hidden = !filtrando;
    $("#mais-triagem").hidden = achados.length <= visiveis;
    $("#mais-triagem").textContent = `Mostrar mais ${numero(Math.min(POR_VEZ, achados.length - visiveis))}`;
  }

  const recomecar = () => {
    visiveis = POR_VEZ;
    mostrar();
  };
  for (const f of filtros) f.addEventListener("input", recomecar);
  limpar.addEventListener("click", () => {
    for (const f of filtros) f.value = "";
    recomecar();
    busca.focus();
  });
  $("#mais-triagem").addEventListener("click", () => {
    visiveis += POR_VEZ;
    mostrar();
  });
  $("#cabecalho-triagem").addEventListener("click", (evento) => {
    const campo = evento.target.closest("th")?.dataset.campo;
    if (!campo) return;
    ordem = { campo, sentido: campo === ordem.campo ? -ordem.sentido : 1 };
    recomecar();
  });

  // A linha inteira abre e fecha; o botão no título serve ao teclado.
  $("#linhas-triagem").addEventListener("click", (evento) => {
    const linha = evento.target.closest("tr.linha");
    if (!linha || evento.target.closest("a") || String(getSelection())) return;
    const a = linhas[linha.dataset.i];
    if (!abertos.delete(a)) abertos.add(a);
    mostrar();
    $(`tr[data-i="${linha.dataset.i}"] .abrir`).focus({ preventScroll: true });
  });

  $("#triagem").hidden = false;
  mostrar();
  if (location.hash === "#triagem") $("#triagem").scrollIntoView();
}
