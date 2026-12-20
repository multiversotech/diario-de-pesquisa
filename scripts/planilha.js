// Lê planilhas .xlsx e .csv sem instalar nada. Devolve [{ nome, linhas }], com as células como texto.
const fs = require("fs");
const path = require("path");
const zlib = require("zlib");

// Um .xlsx é um arquivo zip com XML dentro.
function abrirZip(b) {
  let fim = b.length - 22;
  while (fim >= 0 && b.readUInt32LE(fim) !== 0x06054b50) fim--;
  if (fim < 0) throw new Error("não é uma planilha .xlsx válida (ou está protegida por senha)");
  const arquivos = new Map();
  let p = b.readUInt32LE(fim + 16);
  for (let n = b.readUInt16LE(fim + 10); n > 0; n--) {
    const [tamNome, tamExtra, tamNota] = [28, 30, 32].map((d) => b.readUInt16LE(p + d));
    const nome = b.toString("utf8", p + 46, p + 46 + tamNome);
    arquivos.set(nome, { metodo: b.readUInt16LE(p + 10), tamanho: b.readUInt32LE(p + 20), local: b.readUInt32LE(p + 42) });
    p += 46 + tamNome + tamExtra + tamNota;
  }
  return (nome) => {
    const a = arquivos.get(nome);
    if (!a) return "";
    const inicio = a.local + 30 + b.readUInt16LE(a.local + 26) + b.readUInt16LE(a.local + 28);
    const bruto = b.subarray(inicio, inicio + a.tamanho);
    return (a.metodo ? zlib.inflateRawSync(bruto) : bruto).toString("utf8").replace(/<(\/?)\w+:/g, "<$1");
  };
}

const entidades = { lt: "<", gt: ">", quot: '"', apos: "'", amp: "&" };
const decodificar = (t) =>
  t
    .replace(/&(?:#x([\da-f]+)|#(\d+)|(\w+));/gi, (tudo, hex, dec, nome) =>
      nome ? entidades[nome] ?? tudo : String.fromCodePoint(hex ? parseInt(hex, 16) : Number(dec)))
    .replace(/_x000D_/g, "");
const atributo = (tag, nome) => decodificar(tag.match(new RegExp(`(?:^|\\s)${nome}="([^"]*)"`))?.[1] ?? "");
const textos = (xml) =>
  decodificar([...xml.replace(/<rPh[\s\S]*?<\/rPh>/g, "").matchAll(/<t(?:\s[^>]*)?>([\s\S]*?)<\/t>/g)].map((m) => m[1]).join(""));

function lerXlsx(arquivo) {
  const ler = abrirZip(fs.readFileSync(arquivo));
  const comuns = [...ler("xl/sharedStrings.xml").matchAll(/<si(?:\s[^>]*)?>([\s\S]*?)<\/si>|<si\s*\/>/g)].map((m) => textos(m[1] || ""));
  const destinos = new Map(
    [...ler("xl/_rels/workbook.xml.rels").matchAll(/<Relationship\s([^>]*)>/g)].map((m) => [atributo(m[1], "Id"), atributo(m[1], "Target")]),
  );

  return [...ler("xl/workbook.xml").matchAll(/<sheet\s([^>]*)>/g)].map((m) => {
    const destino = destinos.get(atributo(m[1], "\\w+:id")) || "";
    const xml = ler(destino.startsWith("/") ? destino.slice(1) : `xl/${destino}`);
    let semValor = 0; // Fórmulas que nunca foram calculadas pelo Excel.
    const linhas = [...xml.matchAll(/<row(?:\s[^>]*)?>([\s\S]*?)<\/row>/g)].map((linha) => {
      const celulas = [];
      for (const c of linha[1].matchAll(/<c((?:\s[^>]*?)?)(?:\/>|>([\s\S]*?)<\/c>)/g)) {
        const letras = atributo(c[1], "r").match(/^[A-Z]+/)?.[0];
        const coluna = letras ? [...letras].reduce((n, l) => n * 26 + l.charCodeAt(0) - 64, 0) - 1 : celulas.length;
        const tipo = atributo(c[1], "t");
        const dentro = c[2] || "";
        const valor = dentro.match(/<v(?:\s[^>]*)?>([\s\S]*?)<\/v>/)?.[1];
        if (!valor && tipo !== "str" && /<f[\s>/]/.test(dentro)) semValor++;
        celulas[coluna] =
          tipo === "s" ? comuns[Number(valor)] ?? "" : tipo === "inlineStr" ? textos(dentro) : tipo === "e" ? "" : decodificar(valor ?? "");
      }
      return Array.from(celulas, (c) => (c ?? "").trim());
    });
    return { nome: atributo(m[1], "name"), linhas, semValor };
  });
}

function lerCsv(arquivo) {
  const b = fs.readFileSync(arquivo);
  let texto = b.toString("utf8").replace(/^\uFEFF/, "");
  // O Excel em português às vezes salva em Windows-1252.
  if (texto.includes("\uFFFD")) texto = new TextDecoder("windows-1252").decode(b);
  const primeira = texto.split(/\r?\n/, 1)[0];
  const separador = [";", "\t", ","].sort((x, y) => primeira.split(y).length - primeira.split(x).length)[0];

  const linhas = [];
  let linha = [];
  let celula = "";
  let aspas = false;
  for (let i = 0; i < texto.length; i++) {
    const c = texto[i];
    if (aspas) {
      if (c !== '"') celula += c;
      else if (texto[i + 1] === '"') celula += texto[++i];
      else aspas = false;
    } else if (c === '"' && !celula) aspas = true;
    else if (c === separador || c === "\n") {
      linha.push(celula.trim());
      celula = "";
      if (c === "\n") linha = (linhas.push(linha), []);
    } else celula += c;
  }
  if (celula || linha.length) linhas.push([...linha, celula.trim()]);
  return [{ nome: path.basename(arquivo), linhas, semValor: 0 }];
}

module.exports = (arquivo) => (/\.csv$/i.test(arquivo) ? lerCsv : lerXlsx)(arquivo);
