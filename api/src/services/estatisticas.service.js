const ocorrenciaRepository = require("../repositories/ocorrencias.repository");

async function consultar({ usuario }) {
  if (!usuario) {
    const error = new Error("Usuário não autenticado");
    error.statusCode = 401;
    throw error;
  }

  try {
    await ocorrenciaRepository.listar();
  } catch {
    const error = new Error("Não foi possível consultar as estatísticas");
    error.statusCode = 500;
    throw error;
  }

  throw new Error("Consulta de estatísticas ainda não implementada");
}

async function gerarRelatorio() {
  throw new Error("Geração de relatório ainda não implementada");
}

module.exports = { consultar, gerarRelatorio };
