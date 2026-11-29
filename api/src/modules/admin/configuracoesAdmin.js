
function criarServicoConfiguracoes(_dependencias) {
  async function pendente() {
    throw new Error('Não implementado');
  }

  return {
    listarTipos: pendente,
    listarTiposAtivos: pendente,
    criarTipo: pendente,
    editarTipo: pendente,
    desativarTipo: pendente,
    listarAreas: pendente,
    criarArea: pendente,
    editarArea: pendente,
    removerArea: pendente,
    validarLocalizacao: pendente,
  };
}

module.exports = { criarServicoConfiguracoes };
