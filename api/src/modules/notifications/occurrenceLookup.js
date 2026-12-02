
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

    const { anexo, ...resto } = ocorrencia;
    delete resto.votos;
    delete resto.userId;
    return {
      ...resto,
      ...(anexo ? { anexo: { mime: anexo.mime, tamanho: anexo.tamanho } } : {}),

      type: ocorrencia.tipo,

      lat: ocorrencia.latitude,
      lng: ocorrencia.longitude,

      deleted: Boolean(
        ocorrencia.deleted ||
        ocorrencia.excluida || ocorrencia.status === "excluida"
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
