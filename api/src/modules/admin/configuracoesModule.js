
const path = require('node:path');

const {
  criarRepositorioConfiguracoes,
} = require('./configuracoesRepository');

const {
  criarServicoConfiguracoes,
} = require('./configuracoesAdmin');

const {
  criarRouterConfiguracoes,
} = require('./routesConfiguracoes');

function criarModuloConfiguracoes({
  caminhoArquivo = path.join(
    __dirname,
    '../../data/configuracoes.json'
  ),
} = {}) {
  const repositorio =
    criarRepositorioConfiguracoes(
      caminhoArquivo
    );

  const servico = criarServicoConfiguracoes({
    repositorio,
  });

  const router =
    criarRouterConfiguracoes(servico);

  return {
    router,
    servico,
    repositorio,
  };
}

module.exports = { criarModuloConfiguracoes };
