
const ocorrenciaService = require(
  "../services/ocorrencias.service"
);

async function criar(request, response) {
  try {
    const ocorrencia = await ocorrenciaService.criar(
      request.body,
      request.user?.nomeUsuario ?? null,
      request.user?.id ?? null
    );

    response.status(201).json(ocorrencia);
  } catch (error) {
    const status = error.statusCode || 500;

    response.status(status).json({
      error: error.message,
    });
  }
}

async function listar(request, response) {
  const userId = request.user?.id;
  if (!userId) {
    return response.status(401).json({
      error: "Não autenticado",
    });
  }

  try {
    const ocorrencias = await ocorrenciaService.listarDoUsuario(userId);

    return response.json(ocorrencias);
  } catch (error) {
    return response.status(500).json({
      error: error.message,
    });
  }
}

module.exports = { criar, listar };
