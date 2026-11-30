const ocorrenciaService = require("../services/ocorrencias.service");

async function criar(request, response) {
  try {
    const nomeUsuario =
      (request.user && request.user.nomeUsuario) ||
      (request.body && request.body.nomeUsuario) ||
      null;
    const ocorrencia = await ocorrenciaService.criar(request.body, nomeUsuario);
    response.status(201).json(ocorrencia);
  } catch (error) {
    const status = error.statusCode || 500;
    response.status(status).json({ error: error.message });
  }
}

async function listar(_request, response) {
  try {
    const ocorrencias = await ocorrenciaService.listar();
    response.json(ocorrencias);
  } catch (error) {
    response.status(500).json({ error: error.message });
  }
}

module.exports = { criar, listar };
