const {
  criarRepositorioConfiguracoesPadrao,
} = require("../modules/admin/configuracoesBase");

async function listar() {
  const { areas } =
    await criarRepositorioConfiguracoesPadrao().ler();

  // Mantém também as áreas desativadas para consultas históricas.
  return areas.map((area) => ({
    id: area.id,
    nome: area.nome,
    centro: {
      latitude: area.latitude,
      longitude: area.longitude,
    },
    raioM: area.raioMetros,
  }));
}

module.exports = { listar };
