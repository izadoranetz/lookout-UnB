const crypto = require("node:crypto");
const ocorrenciaRepository = require("../repositories/ocorrencias.repository");

const allowedTypes = [
  "Iluminação",
  "Infraestrutura",
  "Segurança",
  "Limpeza",
  "Outro",
];

async function criar(data) {
  if (!data || typeof data !== "object") {
    const error = new Error("Dados da ocorrência são obrigatórios");
    error.statusCode = 400;
    throw error;
  }

  const tipo = typeof data.tipo === "string" ? data.tipo.trim() : "";
  const descricao =
    typeof data.descricao === "string" ? data.descricao.trim() : "";

  if (!allowedTypes.includes(tipo)) {
    const error = new Error("Tipo de ocorrência inválido");
    error.statusCode = 400;
    throw error;
  }

  if (!descricao) {
    const error = new Error("Descrição é obrigatória");
    error.statusCode = 400;
    throw error;
  }

  const dataAtual = new Date().toISOString();
  const ocorrencia = {
    id: crypto.randomUUID(),
    tipo,
    descricao,
    latitude: typeof data.latitude === "number" ? data.latitude : null,
    longitude: typeof data.longitude === "number" ? data.longitude : null,
    criadaEm: dataAtual,
  };

  await ocorrenciaRepository.criar(ocorrencia);
  return ocorrencia;
}

async function listar() {
  return ocorrenciaRepository.listar();
}

module.exports = { criar, listar };
