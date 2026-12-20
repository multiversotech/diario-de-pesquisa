// Cria a entrada do dia a partir de entradas/_modelo.md.
// Uso: node scripts/nova-entrada.js [AAAA-MM-DD]
const fs = require("fs");
const path = require("path");

const agora = new Date();
const hoje = [agora.getFullYear(), agora.getMonth() + 1, agora.getDate()]
  .map((n) => String(n).padStart(2, "0"))
  .join("-");
const data = process.argv[2] || hoje;
if (!/^\d{4}-\d{2}-\d{2}$/.test(data)) {
  console.error("Use a data no formato AAAA-MM-DD.");
  process.exit(1);
}

const pasta = path.join(__dirname, "..", "entradas");
const texto = fs
  .readFileSync(path.join(pasta, "_modelo.md"), "utf8")
  .replaceAll("AAAA-MM-DD", data)
  .replaceAll("DD/MM/AAAA", data.split("-").reverse().join("/"));

try {
  // "wx" falha se o arquivo já existir, para nunca sobrescrever uma entrada.
  fs.writeFileSync(path.join(pasta, `${data}.md`), texto, { flag: "wx" });
  console.log(`Entrada criada: entradas/${data}.md`);
} catch (erro) {
  if (erro.code !== "EEXIST") throw erro;
  console.error(`entradas/${data}.md já existe; nada foi alterado.`);
  process.exit(1);
}
