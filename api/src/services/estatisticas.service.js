async function consultar({ usuario }) {
  if (!usuario) {
    const error = new Error("Usuário não autenticado");
    error.statusCode = 401;
    throw error;
  }

  throw new Error("Consulta de estatísticas ainda não implementada");
}

async function gerarRelatorio() {
  throw new Error("Geração de relatório ainda não implementada");
}

module.exports = { consultar, gerarRelatorio };
