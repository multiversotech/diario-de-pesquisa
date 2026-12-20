// Monta a lista de artigos da triagem (incluídos e em dúvida) com as planilhas da pasta dados/.
const fs = require("fs");
const path = require("path");
const lerPlanilha = require("./planilha");

const simplificar = (t) =>
  t.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9º°]+/g, " ").trim();

// Como reconhecer cada coluna pelo cabeçalho, já sem acentos nem pontuação.
const colunas = {
  numero: /^(n|no|nº|n°|num|numero|id|registro|numero do registro|n do registro)$/,
  titulo: /^(titulo( do (artigo|registro|trabalho|estudo))?|title|article title|document title)$/,
  autores: /^(autor(es|ia|a)?( es| as)?|authors?)$/,
  ano: /^(ano( de publicacao)?|year|publication year|data( de publicacao)?|date)$/,
  prioridade: /^prioridade( de leitura| final| calculada)?$/,
  doi: /^doi$/,
  criterios: /^criterios?( aplicados| atendidos)?$/,
  eixos: /^eixos?( tematicos?)?$/,
  relevancia: /^relevancia( tematica)?$/,
  importancia: /^importancia( cientifica)?$/,
  justificativa: /^justificativa( da (decisao|triagem))?$/,
  lido: /^(lido|leitura|li)$/,
  status: /^(status|etapa|fase|situacao)( prisma| atual| da revisao)?$/,
  justificativaElegibilidade: /^(minha justificativa|(justificativa|motivo|parecer)( da| de)? (elegibilidade|leitura( integral)?|final))$/,
  link: /^(link|url)( do artigo)?$/,
};
// A decisão revisada por uma pessoa vale mais que a da ferramenta; a anterior nunca vale.
const decisaoValida = /^(decisao|resultado da triagem|status da triagem|classificacao da triagem)\b/;
const decisaoIgnorada = /anterior|original|antes|antiga|piloto|justific|motivo|criterio|confianca|chatgpt/;
const pesoDecisao = (c) => (/human|valida|final|revisa|minha/.test(c) ? 0 : /nova|reavalia|atual/.test(c) ? 1 : 2);

function lerDecisao(valor) {
  const v = simplificar(valor);
  if (/exclu|nao inclu|^exclude/.test(v)) return "excluido";
  if (/duvida|talvez|^maybe/.test(v)) return "duvida";
  return /inclu/.test(v) ? "incluido" : "";
}

// Excluídos na triagem não aparecem; os lidos ou com justificativa própria continuam, com o motivo.
const entraNaTabela = (a) => a.decisao !== "excluido" || a.lido || Boolean(a.justificativaElegibilidade);

function acharCabecalho(linhas) {
  for (let i = 0; i < Math.min(linhas.length, 20); i++) {
    const nomes = linhas[i].map(simplificar);
    const onde = Object.fromEntries(Object.entries(colunas).map(([campo, re]) => [campo, nomes.findIndex((n) => re.test(n))]));
    const decisoes = nomes
      .map((nome, coluna) => ({ nome, coluna }))
      .filter((c) => decisaoValida.test(c.nome) && !decisaoIgnorada.test(c.nome))
      .sort((a, b) => pesoDecisao(a.nome) - pesoDecisao(b.nome))
      .map((c) => c.coluna);
    if (onde.titulo >= 0 && decisoes.length) return { inicio: i + 1, onde, decisoes };
  }
  return null;
}

const doiOuLink = (doi, link) => (doi ? `https://doi.org/${doi}` : /^https?:\/\//i.test(link) ? link : "");

module.exports = function lerTriagem(pasta, registros, avisos) {
  const todosArquivos = fs.readdirSync(pasta).filter((f) => /\.(xlsx?|csv)$/i.test(f) && !f.startsWith("~$") && !f.startsWith("_"));
  // A amostra só vale enquanto não houver outra planilha.
  const amostra = (f) => /amostra/i.test(f);
  const soAmostra = todosArquivos.every(amostra);
  const arquivos = soAmostra ? todosArquivos : todosArquivos.filter((f) => !amostra(f));
  const abas = [];
  for (const arquivo of arquivos) {
    try {
      if (/\.xls$/i.test(arquivo)) throw new Error("salve como .xlsx ou .csv");
      const uteis = lerPlanilha(path.join(pasta, arquivo))
        .filter((a) => !/duplicat/.test(simplificar(a.nome)) || /\.csv$/i.test(arquivo))
        .map((a) => ({ ...a, arquivo, cabecalho: acharCabecalho(a.linhas) }))
        .filter((a) => a.cabecalho);
      if (!uteis.length) avisos.push(`dados/${arquivo}: não achei uma aba com as colunas "Título" e "Decisão".`);
      abas.push(...uteis);
    } catch (erro) {
      avisos.push(`dados/${arquivo}: não consegui ler${erro.code === "EBUSY" ? ", feche a planilha no Excel" : ""} (${erro.message}).`);
    }
  }

  // Quando um registro está em mais de uma aba, vale a reavaliação e depois a aba maior.
  const reavaliada = (a) => /reavalia/.test(simplificar(a.nome));
  abas.sort((a, b) => reavaliada(b) - reavaliada(a) || b.linhas.length - a.linhas.length);

  const removidos = new Set((registros.duplicatasRemovidas || []).map(String));
  const porChave = new Map();
  const porTitulo = new Map();
  const todos = [];
  for (const { linhas, cabecalho, arquivo, nome, semValor } of abas) {
    const { inicio, onde, decisoes } = cabecalho;
    if (semValor) avisos.push(`dados/${arquivo}, aba "${nome}": há fórmulas sem resultado. Abra no Excel, salve e gere de novo.`);
    const daAba = [];
    for (const linha of linhas.slice(inicio)) {
      const campo = (c) => (onde[c] >= 0 ? (linha[onde[c]] || "").replace(/\s+/g, " ") : "");
      const titulo = campo("titulo");
      if (!titulo) continue;
      const n = campo("numero").replace(/\.0+$/, "");
      const chaveTitulo = simplificar(titulo);
      const chave = `${n}|${chaveTitulo}`;
      const maiuscula = (t) => t && t[0].toUpperCase() + t.slice(1);
      const decisao = decisoes.map((c) => lerDecisao(linha[c] || "")).find(Boolean) || "";
      const artigo = {
        n,
        titulo,
        autores: campo("autores"),
        ano: campo("ano").match(/\b(19|20)\d{2}\b/)?.[0] || "",
        ...Object.fromEntries(["criterios", "eixos", "relevancia", "importancia", "justificativa", "justificativaElegibilidade"].map((c) => [c, campo(c)])),
        prioridade: maiuscula(campo("prioridade")),
        lido: /^(sim|s|x|ok|lido|true|verdadeiro|1|✓|✔|✅|☑)/i.test(campo("lido")),
        status: maiuscula(campo("status")),
        decisao,
        link: doiOuLink(campo("doi").match(/10\.\d{4,}\/\S+/)?.[0], campo("link")),
      };

      // Registro repetido: vale a decisão que já entrou, e esta linha só completa o que faltava.
      const repetido = n ? porChave.get(chave) : porTitulo.get(chaveTitulo);
      if (repetido) {
        for (const c of Object.keys(artigo)) repetido[c] ||= artigo[c];
        continue;
      }
      daAba.push([chaveTitulo, artigo]);
      if (n) porChave.set(chave, artigo);
      if (!removidos.has(n)) todos.push(artigo);
    }
    for (const [t, artigo] of daAba) if (!porTitulo.has(t)) porTitulo.set(t, artigo);
  }

  const classificados = todos.filter((a) => a.decisao);
  const artigos = classificados.filter(entraNaTabela);
  const semDecisao = todos.length - classificados.length;
  if (semDecisao) avisos.push(`triagem: ${semDecisao} registro(s) sem decisão reconhecida ficaram fora da tabela.`);
  if (!soAmostra && todos.some((a) => a.decisao)) {
    for (const [decisao, nome] of [["incluido", "Incluídos"], ["duvida", "Em dúvida"]]) {
      const n = todos.filter((a) => a.decisao === decisao).length;
      const esperado = registros.decisoes.find((d) => d.nome === nome)?.n;
      if (n !== esperado) avisos.push(`triagem: a planilha tem ${n} em "${nome}", mas dados/registros-bibliograficos.json diz ${esperado}.`);
    }
  }
  return artigos;
};
