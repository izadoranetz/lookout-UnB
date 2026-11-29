
const express = require('express');
const { ErroAdmin } = require('./ocorrenciasAdmin');

function tratarErro(res, erro) {
  if (erro instanceof ErroAdmin) {
    return res.status(erro.statusCode).json({
      erro: erro.message,
    });
  }

  return res.status(500).json({
    erro: 'Erro interno do servidor',
  });
}

function criarRouterAdmin(servico) {
  const router = express.Router();

  // T38 - Dashboard administrativo
  router.get('/dashboard', async (req, res) => {
    try {
      const resultado = await servico.dashboard(
        req.user,
        req.query.status
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // T39 - Atualização de status de ocorrência
  router.patch('/ocorrencias/:id/status', async (req, res) => {
    try {
      const resultado = await servico.alterarStatus(
        req.user,
        req.params.id,
        req.body?.status
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  return router;
}

module.exports = { criarRouterAdmin };
