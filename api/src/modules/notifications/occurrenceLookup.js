
const ocorrenciaRepository =
  require("../../repositories/ocorrencias.repository");

/**
 * Consulta a base compartilhada de ocorrências
 * e adapta os campos para o módulo de notificações.
 */
function createOccurrenceLookup(repositorio) {
  return async function getOccurrence(id) {
    const ocorrencias =
      await repositorio.listar();

    const ocorrencia = ocorrencias.find(
      item => String(item.id) === String(id)
    );

    if (!ocorrencia) {
      return null;
    }

    return {
      ...ocorrencia,

      type: ocorrencia.tipo,

      lat: ocorrencia.latitude,
      lng: ocorrencia.longitude,

      deleted: Boolean(
        ocorrencia.deleted ||
        ocorrencia.excluida
      ),
    };
  };
}

function createOccurrenceList(repositorio) {
  return async function listOccurrences(userId) {
    const ocorrencias = await repositorio.listar();

    return ocorrencias
      .filter(
        ocorrencia =>
          !ocorrencia.deleted &&
          !ocorrencia.excluida &&
          String(ocorrencia.userId) !== String(userId)
      )
      .map(ocorrencia => ({
        id: String(ocorrencia.id),
        type: ocorrencia.tipo,
        description: ocorrencia.descricao,
        lat: ocorrencia.latitude ?? null,
        lng: ocorrencia.longitude ?? null,
        status: ocorrencia.status,
        createdAt: ocorrencia.criadaEm,
      }));
  };
}

const getOccurrence =
  createOccurrenceLookup(
    ocorrenciaRepository
  );
const listOccurrences =
  createOccurrenceList(
    ocorrenciaRepository
  );

module.exports = {
  getOccurrence,
  createOccurrenceLookup,
  listOccurrences,
  createOccurrenceList,
};
