const crypto = require("node:crypto");
const ocorrenciaRepository = require("../repositories/ocorrencias.repository");
const eventoRepository = require("../repositories/eventos.repository");

async function consultar({ usuario, regiaoId, periodo }) {
  if (!usuario) {
    const error = new Error("Usuário não autenticado");
    error.statusCode = 401;
    throw error;
  }

  let ocorrencias;
  try {
    ocorrencias = await ocorrenciaRepository.listar();
  } catch {
    const error = new Error("Não foi possível consultar as estatísticas");
    error.statusCode = 500;
    throw error;
  }

  if (ocorrencias.length === 0) {
    try {
      await eventoRepository.criar({
        id: crypto.randomUUID(),
        usuarioId: usuario.id,
        tipo: "pesquisa",
        regiaoId,
        criadaEm: new Date().toISOString(),
      });
    } catch (error) {
      console.error("Falha ao registrar evento de uso", error);
    }

    return {
      vazio: true,
      mensagem: "Não há ocorrências no período.",
      porRegiao: [],
      evolucao: [],
    };
  }

  throw new Error("Consulta de estatísticas ainda não implementada");
}

async function gerarRelatorio() {
  throw new Error("Geração de relatório ainda não implementada");
}

module.exports = { consultar, gerarRelatorio };
