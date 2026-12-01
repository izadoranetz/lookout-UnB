
const express = require("express");

const {
  criarServicoAdmin,
} = require("./ocorrenciasAdmin");

const {
  criarRouterAdmin,
} = require("./routes");

const {
  criarModuloConfiguracoes,
} = require("./configuracoesModule");

function criarModuloAdmin({
  repositorioOcorrencias,
  notificar,
  autenticar,
  caminhoArquivo,
}) {
  if (typeof autenticar !== "function") {
    throw new TypeError(
      "Middleware de autenticação obrigatório"
    );
  }

  if (
    typeof repositorioOcorrencias?.listar !== "function" ||
    typeof repositorioOcorrencias?.atualizar !== "function"
  ) {
    throw new TypeError(
      "Repositório de ocorrências incompatível"
    );
  }

  const servicoOcorrencias =
    criarServicoAdmin({
      repositorio:
        repositorioOcorrencias,
      notificar,
    });

  const configuracoes =
    criarModuloConfiguracoes({
      caminhoArquivo,
    });

  const router = express.Router();

  router.use(autenticar);

  router.use(
    criarRouterAdmin(
      servicoOcorrencias
    )
  );

  router.use(
    configuracoes.router
  );

  return {
    router,
    servicoOcorrencias,
    servicoConfiguracoes:
      configuracoes.servico,
  };
}

module.exports = {
  criarModuloAdmin,
};
