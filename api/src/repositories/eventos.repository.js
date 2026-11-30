const fs = require("node:fs/promises");
const path = require("node:path");

function obterCaminhos() {
  const dataDir =
    process.env.DATA_DIR || path.join(__dirname, "..", "data");
  return {
    dataDir,
    dataFile: path.join(dataDir, "eventos.json"),
  };
}

async function criar(evento) {
  const { dataDir, dataFile } = obterCaminhos();
  const conteudo = await fs.readFile(dataFile, "utf8");
  const eventos = JSON.parse(conteudo);
  eventos.push(evento);

  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(eventos, null, 2), "utf8");
  return evento;
}

async function listar() {
  const { dataFile } = obterCaminhos();
  const conteudo = await fs.readFile(dataFile, "utf8");
  return JSON.parse(conteudo);
}

module.exports = { criar, listar };
