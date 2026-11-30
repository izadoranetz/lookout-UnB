const fs = require("node:fs/promises");
const path = require("node:path");
const { createHash } = require("node:crypto");
const {
  criarRepositorioConfiguracoes,
} = require("./configuracoesRepository");

function obterDiretorioDados() {
  return path.resolve(
    process.env.DATA_DIR || path.join(__dirname, "../../data")
  );
}

async function lerListaLegada(diretorio, nomeArquivo) {
  let conteudo;

  try {
    conteudo = await fs.readFile(
      path.join(diretorio, nomeArquivo),
      "utf8"
    );
  } catch (erro) {
    if (erro.code === "ENOENT") return [];
    throw erro;
  }

  const dados = JSON.parse(conteudo);

  if (!Array.isArray(dados)) {
    throw new Error(`Estrutura inválida em ${nomeArquivo}`);
  }

  return dados;
}

async function lerConfiguracoesLegadas(diretorio) {
  const [tipos, areas] = await Promise.all([
    lerListaLegada(diretorio, "tipos.json"),
    lerListaLegada(diretorio, "areas.json"),
  ]);

  return {
    tipos: tipos.map((nome) => {
      if (typeof nome !== "string" || !nome.trim()) {
        throw new Error("Tipo legado inválido");
      }

      return {
        id: `tipo-${createHash("sha256").update(nome).digest("hex")}`,
        nome,
        ativo: true,
      };
    }),
    areas: areas.map((area) => {
      if (
        !area ||
        typeof area.id !== "string" ||
        typeof area.nome !== "string" ||
        !Number.isFinite(area.centro?.latitude) ||
        !Number.isFinite(area.centro?.longitude) ||
        !Number.isFinite(area.raioM) ||
        area.raioM <= 0
      ) {
        throw new Error("Área legada inválida");
      }

      return {
        id: area.id,
        nome: area.nome,
        latitude: area.centro.latitude,
        longitude: area.centro.longitude,
        raioMetros: area.raioM,
        ativo: true,
      };
    }),
  };
}

function criarRepositorioConfiguracoesPadrao() {
  const diretorio = obterDiretorioDados();

  return criarRepositorioConfiguracoes(
    path.join(diretorio, "configuracoes.json"),
    { lerInicial: () => lerConfiguracoesLegadas(diretorio) }
  );
}

module.exports = { criarRepositorioConfiguracoesPadrao };
