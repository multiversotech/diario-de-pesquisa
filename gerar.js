// Lê entradas/*.md, artigos/*.md e dados/ e escreve src/data/entradas.js e src/data/triagem.js.
// Uso: node gerar.js
const fs = require("fs");
const path = require("path");
const { converter, semTags } = require("./scripts/markdown");
const vocabulario = require("./scripts/vocabulario");
const lerTriagem = require("./scripts/triagem");

const PASTA = path.join(__dirname, "entradas");
const PASTA_ARTIGOS = path.join(__dirname, "artigos");
const SAIDA = path.join(__dirname, "src", "data", "entradas.js");
const REPOSITORIO = "https://github.com/mariisena/pic_pibic_deteccao_ameacas_ia/blob/main";

const avisos = [];

const decodificar = (t) =>
  t.replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&amp;/g, "&");

function lerMetadados(texto, arquivo) {
  const m = texto
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${arquivo}: faltam os metadados entre "---" no começo do arquivo.`);
  const semAspas = (v) => v.trim().replace(/^["']|["']$/g, "");
  const meta = {};
  for (const linha of m[1].split("\n")) {
    const campo = linha.match(/^(\w+):\s*(.*)$/);
    if (!campo) continue;
    const lista = campo[2].match(/^\[(.*)\]\s*$/);
    // Vírgulas dentro de parênteses não separam itens.
    meta[campo[1]] = lista
      ? lista[1].split(/,(?![^(]*\))/).map(semAspas).filter(Boolean)
      : semAspas(campo[2]);
  }
  return { meta, corpo: m[2] };
}

// Junta os primeiros parágrafos; "[…]" marca uma lista ou tabela pulada no meio.
function resumir(html, limite = 420) {
  let texto = "";
  for (const p of html.matchAll(/<p>([\s\S]*?)<\/p>/g)) {
    const trecho = decodificar(semTags(p[1])).trim();
    if (!texto && trecho.length <= 40) continue;
    texto += (/:$/.test(texto) ? " […] " : texto ? " " : "") + trecho;
    if (texto.length > limite) break;
  }
  if (texto.length <= limite) return texto;
  return texto.slice(0, limite).replace(/\s+\S*$/, "").replace(/[,.;:]$/, "") + "…";
}

function lerEntrada(arquivo) {
  const { meta, corpo } = lerMetadados(fs.readFileSync(path.join(PASTA, arquivo), "utf8"), arquivo);
  const id = arquivo.replace(/\.md$/, "");
  const data = id.slice(0, 10);
  if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    throw new Error(`${arquivo}: o nome precisa começar com a data (AAAA-MM-DD).`);
  }

  const lista = (campo) => (Array.isArray(meta[campo]) ? meta[campo] : []);
  const tags = lista("tags").filter((t) => !/^tag \d+$/i.test(t));
  if (meta.date !== data) avisos.push(`${arquivo}: "date" (${meta.date}) é diferente da data no nome do arquivo.`);
  if (!vocabulario.status[meta.status]) avisos.push(`${arquivo}: status desconhecido "${meta.status}".`);
  if (tags.length < lista("tags").length) avisos.push(`${arquivo}: as tags de exemplo ("Tag 1") foram ignoradas.`);
  for (const c of lista("categories")) {
    if (!vocabulario.categorias[c]) avisos.push(`${arquivo}: categoria desconhecida "${c}".`);
  }

  const { html, titulos } = converter(corpo.replace(/^\s*#\s+.*\n/, ""), {
    resolverLink: (url) => (url.startsWith("/") ? REPOSITORIO + url : url),
    diagrama: (n) => {
      const svg = path.join(PASTA, "diagramas", `${id}-${n}.svg`);
      if (fs.existsSync(svg)) return `data:image/svg+xml;base64,${fs.readFileSync(svg).toString("base64")}`;
      avisos.push(`${arquivo}: falta o desenho entradas/diagramas/${id}-${n}.svg.`);
      return "";
    },
  });

  // A entrada tem três partes: a nota pessoal (antes do primeiro "##"),
  // o registro técnico e a seção "Revisão", quando existe.
  const achar = (re, t) => (t.search(re) < 0 ? t.length : t.search(re));
  const limpar = (h) => h.trim().replace(/<hr>$/, "").trim();
  const corte = achar(/<h2 /, html);
  const resto = html.slice(corte);
  const corteRevisao = achar(/<h2 id="revisao"/, resto);
  const nota = limpar(
    html.slice(0, corte).replace(/^\s*<p class="rotulo">[^\n]*Reflexão da pesquisadora[^\n]*<\/p>/, ""),
  );
  const conteudo = limpar(resto.slice(0, corteRevisao));
  const texto = decodificar(
    semTags(`${nota} ${conteudo}`.replace(/<!--[\s\S]*?-->/g, " ").replace(/<\/(p|li|td|th|h\d|div)>/g, " ")),
  ).replace(/\s+/g, " ").trim();

  // Humor do dia, opcional: um emoji e, se quiser, algumas palavras.
  const humor = String(meta.humor || "").match(/^([^\p{L}]*)(.*)$/u);
  if (humor[2] && !humor[1].trim()) avisos.push(`${arquivo}: o humor precisa começar com um emoji.`);

  return {
    id,
    data,
    humor: humor[1].trim(),
    humorTexto: humor[1].trim() ? humor[2].trim() : "",
    registro: meta.id || "",
    titulo: meta.title || "",
    status: meta.status,
    categorias: lista("categories"),
    tags,
    revisores: lista("reviewed_by"),
    resumo: resumir(nota || conteudo),
    minutos: Math.max(1, Math.round(texto.split(" ").length / 200)),
    secoes: titulos
      .filter((t) => t.nivel === 2 && t.id !== "revisao")
      .map((t) => ({ texto: decodificar(t.texto), id: t.id })),
    nota,
    conteudo,
    revisao: resto.slice(corteRevisao).replace(/^<h2[^\n]*<\/h2>/, "").trim(),
    texto,
  };
}

const entradas = fs
  .readdirSync(PASTA)
  .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
  .map(lerEntrada)
  .sort((a, b) => b.id.localeCompare(a.id));

// O texto do artigo é livre; nos metadados, só o título é obrigatório.
function lerArtigo(arquivo) {
  const { meta, corpo } = lerMetadados(fs.readFileSync(path.join(PASTA_ARTIGOS, arquivo), "utf8"), arquivo);
  const campo = (nome) => [].concat(meta[nome] ?? []).join(", ");
  if (/^(sim|true)$/i.test(campo("rascunho"))) return null;
  if (!campo("titulo")) throw new Error(`${arquivo}: falta o título.`);

  let situacao = campo("situacao").toLowerCase();
  if (situacao && !vocabulario.situacoes[situacao]) {
    avisos.push(`${arquivo}: situação desconhecida "${situacao}" foi ignorada.`);
    situacao = "";
  }
  const link = campo("link");
  const linkValido = /^https?:\/\//i.test(link);
  if (link && !linkValido) avisos.push(`${arquivo}: o link precisa começar com https://.`);

  const { html, titulos } = converter(corpo.replace(/<!--[\s\S]*?-->/g, ""), {
    resolverLink: (url) => (url.startsWith("/") ? REPOSITORIO + url : url),
    diagrama: () => "",
  });
  const texto = decodificar(semTags(html.replace(/<\/(p|li|td|th|h\d|div)>/g, " "))).replace(/\s+/g, " ").trim();

  return {
    id: arquivo.replace(/\.md$/, ""),
    titulo: campo("titulo"),
    autores: campo("autores"),
    ano: campo("ano"),
    publicacao: campo("publicacao"),
    link: linkValido ? link : "",
    situacao,
    temas: campo("temas").split(",").map((t) => t.trim()).filter(Boolean),
    resumo: resumir(html) || (texto.length > 420 ? `${texto.slice(0, 420).replace(/\s+\S*$/, "")}…` : texto),
    secoes: titulos.filter((t) => t.nivel === 2).map((t) => ({ texto: decodificar(t.texto), id: t.id })),
    html: html.trim(),
    texto,
  };
}

const ordemSituacao = ["lendo", "lido", "para ler", ""];
const artigos = fs
  .readdirSync(PASTA_ARTIGOS)
  .filter((f) => f.endsWith(".md") && !f.startsWith("_"))
  .map(lerArtigo)
  .filter(Boolean)
  .sort(
    (a, b) =>
      ordemSituacao.indexOf(a.situacao) - ordemSituacao.indexOf(b.situacao) || a.titulo.localeCompare(b.titulo, "pt-BR"),
  );

const registros = JSON.parse(fs.readFileSync(path.join(__dirname, "dados", "registros-bibliograficos.json"), "utf8"));
const triagem = lerTriagem(path.join(__dirname, "dados"), registros, avisos);
for (const a of artigos) {
  const igual = (t) => t.titulo.toLowerCase().trim() === a.titulo.toLowerCase().trim();
  if (a.id !== "exemplo" && triagem.length && !triagem.some(igual)) {
    avisos.push(`artigos/${a.id}.md: nenhum artigo da triagem tem esse título, então as anotações ficam sem link na tabela.`);
  }
}
const dados = { ...vocabulario, entradas, artigos, registros };

fs.mkdirSync(path.dirname(SAIDA), { recursive: true });
fs.writeFileSync(SAIDA, `// Gerado por gerar.js: não edite à mão.\nwindow.DIARIO = ${JSON.stringify(dados)};\n`);
// Fica em arquivo separado porque só a página Acompanhamento usa.
fs.writeFileSync(
  path.join(path.dirname(SAIDA), "triagem.js"),
  `// Gerado por gerar.js: não edite à mão.\nwindow.TRIAGEM = ${JSON.stringify(triagem)};\n`,
);

console.log(`Gerados: ${entradas.length} entradas e ${artigos.length} ${artigos.length === 1 ? "artigo" : "artigos"} em src/data/entradas.js.`);
if (triagem.length) console.log(`Triagem: ${triagem.length} artigos na tabela.`);
for (const aviso of avisos) console.warn(`Aviso: ${aviso}`);
