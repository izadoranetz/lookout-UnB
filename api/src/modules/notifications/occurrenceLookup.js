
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

const getOccurrence =
  createOccurrenceLookup(
    ocorrenciaRepository
  );

module.exports = {
  getOccurrence,
  createOccurrenceLookup,
};
