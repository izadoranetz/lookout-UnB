
function criarRepositorioConfiguracoes(_caminhoArquivo) {
  async function pendente() {
    throw new Error('Não implementado');
  }

  return {
    ler: pendente,
    atualizar: pendente,
  };
}

module.exports = { criarRepositorioConfiguracoes };
