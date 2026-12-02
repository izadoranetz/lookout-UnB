const fs = require("node:fs/promises");
const path = require("node:path");

function caminhoDoArquivo() {
  const dataDir = process.env.DATA_DIR || path.join(__dirname, "..", "data");

  return path.join(dataDir, "usuarios.json");
}

// async function listar() {
//   const dataDir = process.env.DATA_DIR || path.join(__dirname, "..", "data");

//   return path.join(dataDir, "usuarios.json");
// }

async function listar() {
  try {
    const conteudo = await fs.readFile(caminhoDoArquivo(), "utf8");

    return JSON.parse(conteudo);
  } catch (erro) {
    // Primeiro cadastro: o arquivo ainda não existe.
    if (erro.code === "ENOENT") {
      return [];
    }

    throw erro;
  }
}

async function criar(usuario) {
  const usuarios = await listar();
  usuarios.push(usuario);

  const arquivo = caminhoDoArquivo();
  await fs.mkdir(path.dirname(arquivo), { recursive: true });
  await fs.writeFile(arquivo, `${JSON.stringify(usuarios, null, 2)}\n`, "utf8");

  return usuario;
}

async function obterPorNomeUsuario(nomeUsuario) {
  const usuarios = await listar();

  return (
    usuarios.find((usuario) => usuario.nomeUsuario === nomeUsuario) || null
  );
}

module.exports = {
  listar,
  criar,
  obterPorNomeUsuario,
};
