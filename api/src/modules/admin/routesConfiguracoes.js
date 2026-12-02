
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

function criarRouterConfiguracoes(servico) {
  const router = express.Router();

  // Listar tipos de ocorrência.
  router.get('/tipos', async (req, res) => {
    try {
      const resultado = await servico.listarTipos(
        req.user
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Cadastrar tipo de ocorrência.
  router.post('/tipos', async (req, res) => {
    try {
      const resultado = await servico.criarTipo(
        req.user,
        req.body
      );

      return res.status(201).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Editar tipo de ocorrência.
  router.patch('/tipos/:id', async (req, res) => {
    try {
      const resultado = await servico.editarTipo(
        req.user,
        req.params.id,
        req.body
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Desativar tipo de ocorrência.
  router.delete('/tipos/:id', async (req, res) => {
    try {
      const resultado = await servico.desativarTipo(
        req.user,
        req.params.id
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Listar áreas permitidas.
  router.get('/areas', async (req, res) => {
    try {
      const resultado = await servico.listarAreas(
        req.user
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Cadastrar área permitida.
  router.post('/areas', async (req, res) => {
    try {
      const resultado = await servico.criarArea(
        req.user,
        req.body
      );

      return res.status(201).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Editar área permitida.
  router.patch('/areas/:id', async (req, res) => {
    try {
      const resultado = await servico.editarArea(
        req.user,
        req.params.id,
        req.body
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  // Remover área logicamente.
  router.delete('/areas/:id', async (req, res) => {
    try {
      const resultado = await servico.removerArea(
        req.user,
        req.params.id
      );

      return res.status(200).json(resultado);
    } catch (erro) {
      return tratarErro(res, erro);
    }
  });

  return router;
}

module.exports = { criarRouterConfiguracoes };
