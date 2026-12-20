// Conversor de Markdown para HTML, sem dependências.
// Cobre o que o diário usa: títulos, parágrafos, listas, tabelas, citações,
// código, links, imagens, HTML embutido e diagramas Mermaid (via SVG exportado).

const escapar = (t) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const semTags = (h) => h.replace(/<[^>]+>/g, "");

const slug = (t) =>
  semTags(t)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/&\w+;/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

function emLinha(texto, opcoes) {
  // Código, tags e links saem do texto antes da formatação e voltam no final.
  const guardados = [];
  const guardar = (html) => `\u0000${guardados.push(html) - 1}\u0000`;
  const link = (url) => escapar(opcoes.resolverLink ? opcoes.resolverLink(url) : url);
  let t = texto
    .replace(/(`+)(.+?)\1/g, (_, _c, c) => guardar(`<code>${escapar(c.trim())}</code>`))
    .replace(/<!--.*?-->|<\/?[a-zA-Z][^>]*>/g, (tag) => guardar(tag))
    .replace(/&(?!#?\w+;)/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (_, alt, url) =>
      guardar(`<img src="${link(url)}" alt="${alt.replace(/"/g, "&quot;")}" loading="lazy">`))
    .replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (_, rotulo, url) =>
      `${guardar(`<a href="${link(url)}">`)}${rotulo}${guardar("</a>")}`)
    .replace(/(^|[\s(])(https?:\/\/[^\s<)]+[^\s<).,;:])/g, (_, antes, url) =>
      `${antes}${guardar(`<a href="${url}">${url}</a>`)}`)
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/(^|[^\w*])\*(?!\s)([^*]+?)\*(?!\w)/g, "$1<em>$2</em>")
    .replace(/(^|[^\w])_(?!\s)([^_]+?)_(?!\w)/g, "$1<em>$2</em>")
    .replace(/~~(.+?)~~/g, "<del>$1</del>");
  while (/\u0000\d+\u0000/.test(t)) t = t.replace(/\u0000(\d+)\u0000/g, (_, i) => guardados[i]);
  return t;
}

// Divide uma linha de tabela em células, ignorando "|" escapado ou dentro de código.
function celulas(linha) {
  const saida = [""];
  let codigo = false;
  const s = linha.trim().replace(/^\|/, "").replace(/\|$/, "");
  for (let i = 0; i < s.length; i++) {
    if (s[i] === "\\" && s[i + 1] === "|") {
      saida[saida.length - 1] += "|";
      i++;
    } else if (s[i] === "|" && !codigo) {
      saida.push("");
    } else {
      if (s[i] === "`") codigo = !codigo;
      saida[saida.length - 1] += s[i];
    }
  }
  return saida.map((c) => c.trim());
}

const ITEM = /^(\s*)([-*+]|\d+[.)])\s+(.*)$/;
const CONTINUA_ITEM = /^\s{2,}\S/;
const REGUA = /^\s*([-*_])(\s*\1){2,}\s*$/;
const SEPARADOR = /^\s*\|?\s*:?-+:?\s*(\|\s*:?-+:?\s*)*\|?\s*$/;
const BLOCO_HTML = /^\s*<(div|table|details|figure|section|svg|p|iframe)\b/i;
const contar = (t, re) => (t.match(re) || []).length;

function converter(markdown, opcoes = {}) {
  const titulos = [];
  const usados = {};
  let diagramas = 0;

  const ehTabela = (linhas, k) =>
    /\|/.test(linhas[k]) && k + 1 < linhas.length && /\|/.test(linhas[k + 1]) && SEPARADOR.test(linhas[k + 1]);

  function lista(linhas) {
    const [, espacos, marcador] = linhas[0].match(ITEM);
    const itens = [];
    for (const l of linhas) {
      const m = l.match(ITEM);
      if (m && m[1].length <= espacos.length) itens.push({ texto: m[3], filhos: [] });
      else itens[itens.length - 1].filhos.push(l);
    }
    const html = itens.map(({ texto, filhos }) => {
      const tarefa = texto.match(/^\[([ xX])\]\s+(.*)$/);
      const marca = tarefa ? `<input type="checkbox" disabled${tarefa[1] === " " ? "" : " checked"}> ` : "";
      const inicio = filhos.findIndex((f) => ITEM.test(f));
      const continua = (inicio < 0 ? filhos : filhos.slice(0, inicio)).map((f) => f.trim());
      const sub = inicio < 0 ? "" : lista(filhos.slice(inicio));
      return `<li>${marca}${emLinha([tarefa ? tarefa[2] : texto, ...continua].join(" "), opcoes)}${sub}</li>`;
    });
    const tag = /\d/.test(marcador) ? "ol" : "ul";
    return `<${tag}>${html.join("")}</${tag}>`;
  }

  function tabela(linhas) {
    const cabecalho = celulas(linhas[0]);
    const alinhar = celulas(linhas[1]).map((c) => (/^:-+:$/.test(c) ? "center" : /-:$/.test(c) ? "right" : ""));
    const estilo = (k) => (alinhar[k] ? ` style="text-align:${alinhar[k]}"` : "");
    const th = cabecalho.map((c, k) => `<th scope="col"${estilo(k)}>${emLinha(c, opcoes)}</th>`).join("");
    const tr = linhas.slice(2).map((l) => {
      const c = celulas(l);
      return `<tr>${cabecalho.map((_, k) => `<td${estilo(k)}>${emLinha(c[k] || "", opcoes)}</td>`).join("")}</tr>`;
    });
    return `<div class="tabela" tabindex="0" role="region" aria-label="Tabela"><table><thead><tr>${th}</tr></thead><tbody>${tr.join("")}</tbody></table></div>`;
  }

  function blocos(linhas) {
    const html = [];
    let i = 0;
    const iniciaBloco = (k) => {
      const l = linhas[k];
      return /^#{1,6}\s/.test(l) || /^\s*(```|~~~|>)/.test(l) || ITEM.test(l) || BLOCO_HTML.test(l) || REGUA.test(l) || ehTabela(linhas, k);
    };

    while (i < linhas.length) {
      const l = linhas[i];
      let m;
      if (!l.trim()) {
        i++;
      } else if ((m = l.match(/^\s*(```|~~~)\s*(\S*)/))) {
        const corpo = [];
        for (i++; i < linhas.length && !linhas[i].trim().startsWith(m[1]); i++) corpo.push(linhas[i]);
        i++;
        const codigo = `<pre><code>${escapar(corpo.join("\n"))}</code></pre>`;
        if (m[2].toLowerCase() === "mermaid") {
          const svg = opcoes.diagrama && opcoes.diagrama(++diagramas);
          html.push(svg
            ? `<div class="diagrama" tabindex="0" role="region" aria-label="Diagrama"><img src="${svg}" alt="Diagrama ${diagramas} desta entrada"></div>`
            : `<details><summary>Diagrama ainda sem desenho: ver o código Mermaid</summary>${codigo}</details>`);
        } else html.push(codigo);
      } else if ((m = l.match(/^(#{1,6})\s+(.*?)\s*#*$/))) {
        const texto = emLinha(m[2], opcoes);
        let id = slug(texto) || "secao";
        usados[id] = (usados[id] || 0) + 1;
        if (usados[id] > 1) id += `-${usados[id]}`;
        titulos.push({ nivel: m[1].length, texto: semTags(texto), id });
        html.push(`<h${m[1].length} id="${id}">${texto}</h${m[1].length}>`);
        i++;
      } else if (REGUA.test(l)) {
        html.push("<hr>");
        i++;
      } else if (/^\s*<!--/.test(l)) {
        while (i < linhas.length && !linhas[i].includes("-->")) i++;
        i++;
      } else if ((m = l.match(BLOCO_HTML))) {
        // Vai até fechar a tag que abriu o bloco, mesmo com linhas em branco no meio.
        const abre = new RegExp(`<${m[1]}\\b`, "gi");
        const fecha = new RegExp(`</${m[1]}>`, "gi");
        const corpo = [];
        let nivel = 0;
        do {
          corpo.push(linhas[i]);
          nivel += contar(linhas[i], abre) - contar(linhas[i], fecha);
          i++;
        } while (nivel > 0 && i < linhas.length);
        html.push(`<div class="html-embutido">${corpo.join("\n")}</div>`);
      } else if (/^\s*>/.test(l)) {
        const corpo = [];
        while (i < linhas.length && /^\s*>/.test(linhas[i])) corpo.push(linhas[i++].replace(/^\s*>\s?/, ""));
        corpo[0] = corpo[0].replace(/^\[!\w+\]\s*/, "");
        html.push(`<blockquote>${blocos(corpo)}</blockquote>`);
      } else if (ehTabela(linhas, i)) {
        const corpo = [linhas[i], linhas[i + 1]];
        for (i += 2; i < linhas.length && /\|/.test(linhas[i]); i++) corpo.push(linhas[i]);
        html.push(tabela(corpo));
      } else if (ITEM.test(l)) {
        const corpo = [];
        const segue = (k) => k < linhas.length && (ITEM.test(linhas[k]) || CONTINUA_ITEM.test(linhas[k]));
        while (segue(i) || (i < linhas.length && !linhas[i].trim() && segue(i + 1))) {
          if (linhas[i].trim()) corpo.push(linhas[i]);
          i++;
        }
        html.push(lista(corpo));
      } else if (/^\*\*[^*]+\*\*\s*$/.test(l)) {
        // Linha inteira em negrito funciona como um pequeno título.
        html.push(`<p class="rotulo">${emLinha(l.trim(), opcoes)}</p>`);
        i++;
      } else {
        const corpo = [l];
        for (i++; i < linhas.length && linhas[i].trim() && !iniciaBloco(i); i++) corpo.push(linhas[i]);
        const texto = corpo.map((c) => c.trim() + (/ {2,}$/.test(c) ? "<br>" : "")).join(" ");
        html.push(`<p>${emLinha(texto, opcoes)}</p>`);
      }
    }
    return html.join("\n");
  }

  const html = blocos(markdown.replace(/\r\n?/g, "\n").split("\n"));
  return { html, titulos };
}

module.exports = { converter, semTags };
