// Cria um arquivo em branco para anotar um artigo.
// Uso: node scripts/novo-artigo.js "Título do artigo"
const fs = require("fs");
const path = require("path");

const titulo = process.argv.slice(2).join(" ").replace(/\s+/g, " ").trim();
const nome = titulo
  .normalize("NFD")
  .replace(/[\u0300-\u036f]/g, "")
  .toLowerCase()
  .replace(/[^a-z0-9]+/g, "-")
  .slice(0, 60)
  .replace(/^-|-$/g, "");
if (!nome) {
  console.error('Informe o título entre aspas: node scripts/novo-artigo.js "Título do artigo"');
  process.exit(1);
}

const pasta = path.join(__dirname, "..", "artigos");
const texto = `---\ntitulo: ${titulo}\nsituacao: para ler\ntemas: []\n---\n\n`;

try {
  // "wx" falha se o arquivo já existir, para nunca sobrescrever anotações.
  fs.writeFileSync(path.join(pasta, `${nome}.md`), texto, { flag: "wx" });
  console.log(`Arquivo criado: artigos/${nome}.md`);
} catch (erro) {
  if (erro.code !== "EEXIST") throw erro;
  console.error(`artigos/${nome}.md já existe; nada foi alterado.`);
  process.exit(1);
}
