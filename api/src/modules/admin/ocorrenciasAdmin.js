// US8: estrutura inicial para a etapa RED.
function criarServicoAdmin() {
  return {
    async dashboard() {
      throw new Error('Dashboard ainda não implementado');
    },
    async alterarStatus() {
      throw new Error('Alteração de status ainda não implementada');
    },
  };
}

module.exports = { criarServicoAdmin };
