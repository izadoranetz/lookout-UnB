
const fs = require("node:fs/promises");
const path = require("node:path");

const dataFile = path.join(
  __dirname,
  "..",
  "data",
  "usuarios.json"
);

async function listar() {
  const conteudo = await fs.readFile(
    dataFile,
    "utf8"
  );

  return JSON.parse(conteudo);
}

async function obterPorNomeUsuario(
  nomeUsuario
) {
  const usuarios = await listar();

  return usuarios.find(
    usuario =>
      usuario.nomeUsuario === nomeUsuario
  ) || null;
}

module.exports = {
  listar,
  obterPorNomeUsuario,
};
