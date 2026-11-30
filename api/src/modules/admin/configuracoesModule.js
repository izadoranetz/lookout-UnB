const {
  criarRepositorioConfiguracoes,
} = require("./configuracoesRepository");
const {
  criarRepositorioConfiguracoesPadrao,
} = require("./configuracoesBase");
const {
  criarServicoConfiguracoes,
} = require("./configuracoesAdmin");
const {
  criarRouterConfiguracoes,
} = require("./routesConfiguracoes");

function criarModuloConfiguracoes({ caminhoArquivo } = {}) {
  const repositorio = caminhoArquivo === undefined
    ? criarRepositorioConfiguracoesPadrao()
    : criarRepositorioConfiguracoes(caminhoArquivo);

  const servico = criarServicoConfiguracoes({ repositorio });
  const router = criarRouterConfiguracoes(servico);

  return { router, servico, repositorio };
}

module.exports = { criarModuloConfiguracoes };
