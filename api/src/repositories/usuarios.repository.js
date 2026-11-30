const fs = require("node:fs/promises");
const path = require("node:path");

async function listar() {
  const dataDir =
    process.env.DATA_DIR || path.join(__dirname, "..", "data");
  const dataFile = path.join(dataDir, "usuarios.json");
  const conteudo = await fs.readFile(dataFile, "utf8");
  return JSON.parse(conteudo);
}

async function criar(usuario) {
  const usuarios = await listar();
  usuarios.push(usuario);
  await fs.writeFile(
      caminhoDoArquivo(),
      `${JSON.stringify(usuarios, null, 2)}\n`,
      "utf8"
  );
}

module.exports = { listar, criar };
