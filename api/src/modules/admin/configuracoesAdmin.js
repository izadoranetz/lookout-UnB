
const { randomUUID } = require('node:crypto');
const { ErroAdmin } = require('./ocorrenciasAdmin');

const RAIO_TERRA_METROS = 6371000;

function exigirAdmin(usuario) {
  if (!usuario?.id) {
    throw new ErroAdmin(401, 'Não autenticado');
  }

  if (usuario.perfil !== 'administrador') {
    throw new ErroAdmin(403, 'Acesso negado');
  }
}

function validarNome(nome) {
  if (typeof nome !== 'string' || !nome.trim()) {
    throw new ErroAdmin(400, 'Nome inválido');
  }

  return nome.trim();
}

function normalizarNome(nome) {
  return nome.trim().toLowerCase();
}

function verificarNomeDuplicado(registros, nome, idIgnorado) {
  const duplicado = registros.some(registro =>
    registro.id !== idIgnorado &&
    normalizarNome(registro.nome) === normalizarNome(nome)
  );

  if (duplicado) {
    throw new ErroAdmin(409, 'Nome já cadastrado');
  }
}

function buscarRegistro(registros, id) {
  const registro = registros.find(item => item.id === id);

  if (!registro) {
    throw new ErroAdmin(404, 'Registro não encontrado');
  }

  return registro;
}

function validarCoordenadas(latitude, longitude) {
  if (
    !Number.isFinite(latitude) ||
    latitude < -90 ||
    latitude > 90
  ) {
    throw new ErroAdmin(400, 'Latitude inválida');
  }

  if (
    !Number.isFinite(longitude) ||
    longitude < -180 ||
    longitude > 180
  ) {
    throw new ErroAdmin(400, 'Longitude inválida');
  }
}

function validarDadosArea(dados) {
  const nome = validarNome(dados?.nome);

  const {
    latitude,
    longitude,
    raioMetros,
  } = dados;

  validarCoordenadas(latitude, longitude);

  if (
    !Number.isFinite(raioMetros) ||
    raioMetros <= 0
  ) {
    throw new ErroAdmin(400, 'Raio inválido');
  }

  return {
    nome,
    latitude,
    longitude,
    raioMetros,
  };
}

function paraRadianos(graus) {
  return graus * Math.PI / 180;
}

// Fórmula de Haversine: distância geográfica em metros.
function calcularDistancia(lat1, lon1, lat2, lon2) {
  const diferencaLatitude = paraRadianos(lat2 - lat1);
  const diferencaLongitude = paraRadianos(lon2 - lon1);

  const a =
    Math.sin(diferencaLatitude / 2) ** 2 +
    Math.cos(paraRadianos(lat1)) *
    Math.cos(paraRadianos(lat2)) *
    Math.sin(diferencaLongitude / 2) ** 2;

  const valor = Math.min(1, Math.max(0, a));

  const c = 2 * Math.atan2(
    Math.sqrt(valor),
    Math.sqrt(1 - valor)
  );

  return RAIO_TERRA_METROS * c;
}

function criarServicoConfiguracoes({
  repositorio,
  gerarId = randomUUID,
}) {

  // Consultar todos os tipos cadastrados.
  async function listarTipos(usuario) {
    exigirAdmin(usuario);

    const estado = await repositorio.ler();

    return estado.tipos;
  }

  // Consultar tipos disponíveis para novas ocorrências.
  async function listarTiposAtivos() {
    const estado = await repositorio.ler();

    return estado.tipos.filter(tipo => tipo.ativo);
  }

  // Cadastrar tipo de ocorrência.
  async function criarTipo(usuario, dados) {
    exigirAdmin(usuario);

    const nome = validarNome(dados?.nome);

    return repositorio.atualizar(estado => {
      verificarNomeDuplicado(estado.tipos, nome);

      const tipo = {
        id: gerarId(),
        nome,
        ativo: true,
      };

      estado.tipos.push(tipo);

      return tipo;
    });
  }

  // Editar tipo de ocorrência.
  async function editarTipo(usuario, id, dados) {
    exigirAdmin(usuario);

    const nome = validarNome(dados?.nome);

    return repositorio.atualizar(estado => {
      const tipo = buscarRegistro(estado.tipos, id);

      verificarNomeDuplicado(estado.tipos, nome, id);

      tipo.nome = nome;

      return tipo;
    });
  }

  // Desativar tipo sem excluir seu histórico.
  async function desativarTipo(usuario, id) {
    exigirAdmin(usuario);

    return repositorio.atualizar(estado => {
      const tipo = buscarRegistro(estado.tipos, id);

      tipo.ativo = false;

      return tipo;
    });
  }

  // Consultar áreas cadastradas.
  async function listarAreas(usuario) {
    exigirAdmin(usuario);

    const estado = await repositorio.ler();

    return estado.areas;
  }

  // Cadastrar área permitida.
  async function criarArea(usuario, dados) {
    exigirAdmin(usuario);

    const dadosValidados = validarDadosArea(dados);

    return repositorio.atualizar(estado => {
      verificarNomeDuplicado(
        estado.areas,
        dadosValidados.nome
      );

      const area = {
        id: gerarId(),
        ...dadosValidados,
        ativo: true,
      };

      estado.areas.push(area);

      return area;
    });
  }

  // Editar uma área existente.
  async function editarArea(usuario, id, dados) {
    exigirAdmin(usuario);

    const dadosValidados = validarDadosArea(dados);

    return repositorio.atualizar(estado => {
      const area = buscarRegistro(estado.areas, id);

      verificarNomeDuplicado(
        estado.areas,
        dadosValidados.nome,
        id
      );

      Object.assign(area, dadosValidados);

      return area;
    });
  }

  // Remover área logicamente.
  async function removerArea(usuario, id) {
    exigirAdmin(usuario);

    return repositorio.atualizar(estado => {
      const area = buscarRegistro(estado.areas, id);

      area.ativo = false;

      return area;
    });
  }

  // Verificar se a localização pertence a uma área ativa.
  async function validarLocalizacao(latitude, longitude) {
    validarCoordenadas(latitude, longitude);

    const estado = await repositorio.ler();

    const areasValidas = estado.areas
      .filter(area => area.ativo)
      .map(area => ({
        area,
        distancia: calcularDistancia(
          latitude,
          longitude,
          area.latitude,
          area.longitude
        ),
      }))
      .filter(item =>
        item.distancia <= item.area.raioMetros
      )
      .sort((a, b) => a.distancia - b.distancia);

    if (areasValidas.length === 0) {
      throw new ErroAdmin(
        400,
        'Localização fora das áreas permitidas'
      );
    }

    return areasValidas[0].area;
  }

  return {
    listarTipos,
    listarTiposAtivos,
    criarTipo,
    editarTipo,
    desativarTipo,
    listarAreas,
    criarArea,
    editarArea,
    removerArea,
    validarLocalizacao,
  };
}

module.exports = { criarServicoConfiguracoes };
