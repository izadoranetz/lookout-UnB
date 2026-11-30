const fs = require("node:fs/promises");
const path = require("node:path");

async function listar() {
  const dataDir =
    process.env.DATA_DIR || path.join(__dirname, "..", "data");
  const dataFile = path.join(dataDir, "usuarios.json");
  const conteudo = await fs.readFile(dataFile, "utf8");
  return JSON.parse(conteudo);
}

module.exports = { listar };
