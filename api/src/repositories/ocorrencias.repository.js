const fs = require("node:fs/promises");
const path = require("node:path");

const dataFile = path.join(__dirname, "..", "data", "ocorrencias.json");

async function lerArquivos() {
  try {
    const conteudo = await fs.readFile(dataFile, "utf8");
    return JSON.parse(conteudo);
  } catch (error) {
    throw error;
  }
}

async function criar(ocorrencia) {
  const ocorrencias = await lerArquivos();
  ocorrencias.push(ocorrencia);
  await fs.mkdir(path.dirname(dataFile), { recursive: true });
  await fs.writeFile(dataFile, JSON.stringify(ocorrencias, null, 2), "utf8");
  return ocorrencia;
}

async function listar() {
  const ocorrencias = await lerArquivos();
  return ocorrencias.sort((a, b) => b.criadaEm.localeCompare(a.criadaEm));
}

module.exports = { criar, listar };
