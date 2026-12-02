const estatisticasService = require("../services/estatisticas.service");

async function consultar(request, response) {
  try {
    const resultado = await estatisticasService.consultar({
      usuario: request.usuario,
      regiaoId: request.query.regiaoId,
      periodo: request.query.periodo ?? "mes",
    });
    response.json(resultado);
  } catch (error) {
    response
      .status(error.statusCode || 500)
      .json({ error: error.message });
  }
}

async function gerarRelatorio(request, response) {
  try {
    const resultado = await estatisticasService.gerarRelatorio({
      usuario: request.usuario,
      inicio: request.query.inicio,
      fim: request.query.fim,
    });
    response.json(resultado);
  } catch (error) {
    response
      .status(error.statusCode || 500)
      .json({ error: error.message });
  }
}

module.exports = { consultar, gerarRelatorio };
