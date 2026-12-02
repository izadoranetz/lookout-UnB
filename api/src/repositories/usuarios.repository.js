
const fs = require("node:fs/promises");
const path = require("node:path");

function caminhoDoArquivo() {
  const dataDir =
    process.env.DATA_DIR ||
    path.join(__dirname, "..", "data");

  return path.join(dataDir, "usuarios.json");
}

async function listar() {
  const dataDir =
    process.env.DATA_DIR ||
    path.join(__dirname, "..", "data");

  const dataFile = path.join(
    dataDir,
    "usuarios.json"
  );

  const conteudo = await fs.readFile(
    dataFile,
    "utf8"
  );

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

async function obterPorNomeUsuario(nomeUsuario) {
  const usuarios = await listar();

  return usuarios.find(
      (usuario) => usuario.nomeUsuario === nomeUsuario
  ) || null;
}

module.exports = {
  listar,
  criar,
  obterPorNomeUsuario,
};