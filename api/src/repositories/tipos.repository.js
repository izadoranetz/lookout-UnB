const {
  criarRepositorioConfiguracoesPadrao,
} = require("../modules/admin/configuracoesBase");

async function listar() {
  const { tipos } =
    await criarRepositorioConfiguracoesPadrao().ler();

  // Mantém os tipos desativados para os relatórios históricos.
  return tipos.map((tipo) => tipo.nome);
}

module.exports = { listar };
