const crypto = require("node:crypto");
const ocorrenciaRepository = require("../repositories/ocorrencias.repository");
const eventoRepository = require("../repositories/eventos.repository");
const areaRepository = require("../repositories/areas.repository");
const usuarioRepository = require("../repositories/usuarios.repository");
const tiposRepository = require("../repositories/tipos.repository");

const fusoHorario = "America/Sao_Paulo";
const raioTerraMetros = 6371000;
const statusRelatorio = ["aberta", "em andamento", "resolvido"];
const statusContabilizados = new Set(statusRelatorio);
const tiposEventosRelatorio = new Set(["acesso", "pesquisa"]);

function criarErro(mensagem, statusCode) {
  const error = new Error(mensagem);
  error.statusCode = statusCode;
  return error;
}

function formatarDataLocal(data) {
  const partes = new Intl.DateTimeFormat("en-CA", {
    timeZone: fusoHorario,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  })
    .formatToParts(data)
    .reduce((resultado, parte) => {
      if (parte.type !== "literal") {
        resultado[parte.type] = parte.value;
      }
      return resultado;
    }, {});

  return `${partes.year}-${partes.month}-${partes.day}`;
}

function criarJanela(periodo, agora) {
  const inicio = new Date(agora);

  if (periodo === "semana") {
    inicio.setTime(inicio.getTime() - 7 * 24 * 60 * 60 * 1000);
  } else if (periodo === "mes") {
    inicio.setTime(inicio.getTime() - 30 * 24 * 60 * 60 * 1000);
  } else if (periodo === "ano") {
    inicio.setUTCFullYear(inicio.getUTCFullYear() - 1);
  } else {
    throw criarErro("Período inválido", 400);
  }

  return { inicio, fim: agora };
}

function dataISOValida(data) {
  if (typeof data !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(data)) {
    return false;
  }

  const dataConvertida = new Date(`${data}T00:00:00.000Z`);
  return (
    !Number.isNaN(dataConvertida.getTime()) &&
    dataConvertida.toISOString().slice(0, 10) === data
  );
}

function validarPeriodoRelatorio(inicio, fim, agora) {
  if (inicio === undefined && fim === undefined) {
    const dataFim = formatarDataLocal(agora);
    const dataInicio = new Date(`${dataFim}T00:00:00.000Z`);
    dataInicio.setUTCDate(dataInicio.getUTCDate() - 29);

    return {
      inicio: dataInicio.toISOString().slice(0, 10),
      fim: dataFim,
    };
  }

  if (
    !dataISOValida(inicio) ||
    !dataISOValida(fim) ||
    inicio > fim
  ) {
    throw criarErro("Período inválido", 400);
  }

  return { inicio, fim };
}

function estaNoPeriodo(data, periodo) {
  if (typeof data !== "string") {
    return false;
  }

  const dataConvertida = new Date(data);
  if (Number.isNaN(dataConvertida.getTime())) {
    return false;
  }

  const dataLocal = formatarDataLocal(dataConvertida);
  return dataLocal >= periodo.inicio && dataLocal <= periodo.fim;
}

function normalizarStatusRelatorio(status) {
  if (status === undefined) return "aberta";
  if (status === "em_andamento") return "em andamento";
  return status;
}

function ocorrenciaContabilizavel(ocorrencia) {
  const status = normalizarStatusRelatorio(ocorrencia.status);

  return (
    ocorrencia.excluida !== true &&
    ocorrencia.deleted !== true &&
    statusContabilizados.has(status)
  );
}

function criarChavesEvolucao(inicio, fim, periodo) {
  const dataInicio = formatarDataLocal(inicio).split("-").map(Number);
  const dataFim = formatarDataLocal(fim).split("-").map(Number);
  const cursor = new Date(
    Date.UTC(dataInicio[0], dataInicio[1] - 1, periodo === "ano" ? 1 : dataInicio[2]),
  );
  const limite = Date.UTC(
    dataFim[0],
    dataFim[1] - 1,
    periodo === "ano" ? 1 : dataFim[2],
  );
  const chaves = [];

  while (cursor.getTime() <= limite) {
    chaves.push(
      periodo === "ano"
        ? cursor.toISOString().slice(0, 7)
        : cursor.toISOString().slice(0, 10),
    );

    if (periodo === "ano") {
      cursor.setUTCMonth(cursor.getUTCMonth() + 1);
    } else {
      cursor.setUTCDate(cursor.getUTCDate() + 1);
    }
  }

  return chaves;
}

function distanciaMetros(primeira, segunda) {
  const radianos = (graus) => (graus * Math.PI) / 180;
  const latitude1 = radianos(primeira.latitude);
  const latitude2 = radianos(segunda.latitude);
  const diferencaLatitude = latitude2 - latitude1;
  const diferencaLongitude = radianos(segunda.longitude - primeira.longitude);
  const haversine =
    Math.sin(diferencaLatitude / 2) ** 2 +
    Math.cos(latitude1) *
      Math.cos(latitude2) *
      Math.sin(diferencaLongitude / 2) ** 2;

  return (
    2 *
    raioTerraMetros *
    Math.atan2(Math.sqrt(haversine), Math.sqrt(1 - haversine))
  );
}

function encontrarArea(ocorrencia, areas) {
  if (ocorrencia.areaId) return areas.find(a => a.id === ocorrencia.areaId) || null;
  if (
    !Number.isFinite(ocorrencia.latitude) ||
    !Number.isFinite(ocorrencia.longitude)
  ) {
    return null;
  }

  let areaMaisProxima = null;
  let menorDistancia = Infinity;

  for (const area of areas) {
    if (!area.centro || !Number.isFinite(area.raioM)) {
      continue;
    }

    const distancia = distanciaMetros(ocorrencia, area.centro);
    if (distancia <= area.raioM && distancia < menorDistancia) {
      areaMaisProxima = area;
      menorDistancia = distancia;
    }
  }

  return areaMaisProxima;
}

async function registrarPesquisa(usuario, regiaoId) {
  try {
    await eventoRepository.criar({
      id: crypto.randomUUID(),
      usuarioId: usuario.id,
      tipo: "pesquisa",
      regiaoId,
      criadaEm: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Falha ao registrar evento de uso", error);
  }
}

function respostaVazia() {
  return {
    vazio: true,
    mensagem: "Não há ocorrências no período.",
    porRegiao: [],
    evolucao: [],
  };
}

async function consultar({ usuario, regiaoId, periodo }) {
  if (!usuario) {
    throw criarErro("Usuário não autenticado", 401);
  }

  let ocorrencias;
  try {
    ocorrencias = await ocorrenciaRepository.listar();
  } catch {
    throw criarErro("Não foi possível consultar as estatísticas", 500);
  }

  if (ocorrencias.length === 0) {
    await registrarPesquisa(usuario, regiaoId);
    return respostaVazia();
  }

  let areas;
  try {
    areas = await areaRepository.listar();
  } catch {
    throw criarErro("Não foi possível consultar as estatísticas", 500);
  }

  if (areas.length === 0) {
    throw criarErro("Não há regiões cadastradas", 500);
  }

  const regiao = regiaoId
    ? areas.find((area) => area.id === regiaoId)
    : areas[0];
  if (!regiao) {
    throw criarErro("Região inválida", 400);
  }

  const agora = new Date();
  const { inicio, fim } = criarJanela(periodo, agora);
  const totaisPorRegiao = new Map(areas.map((area) => [area.id, 0]));
  const chavesEvolucao = criarChavesEvolucao(inicio, fim, periodo);
  const totaisEvolucao = new Map(chavesEvolucao.map((chave) => [chave, 0]));
  let totalNoPeriodo = 0;

  for (const ocorrencia of ocorrencias) {
    if (!ocorrenciaContabilizavel(ocorrencia)) {
      continue;
    }

    const criadaEm = new Date(ocorrencia.criadaEm);
    if (
      Number.isNaN(criadaEm.getTime()) ||
      criadaEm < inicio ||
      criadaEm > fim
    ) {
      continue;
    }

    const area = encontrarArea(ocorrencia, areas);
    if (!area) {
      continue;
    }

    totaisPorRegiao.set(area.id, totaisPorRegiao.get(area.id) + 1);
    totalNoPeriodo += 1;

    if (area.id === regiao.id) {
      const chave =
        periodo === "ano"
          ? formatarDataLocal(criadaEm).slice(0, 7)
          : formatarDataLocal(criadaEm);
      totaisEvolucao.set(chave, totaisEvolucao.get(chave) + 1);
    }
  }

  if (totalNoPeriodo === 0) {
    await registrarPesquisa(usuario, regiao.id);
    return respostaVazia();
  }

  await registrarPesquisa(usuario, regiao.id);

  return {
    vazio: false,
    regiao: { id: regiao.id, nome: regiao.nome },
    periodo,
    porRegiao: areas.map((area) => ({
      regiaoId: area.id,
      nome: area.nome,
      total: totaisPorRegiao.get(area.id),
    })),
    evolucao: chavesEvolucao.map((data) => ({
      data,
      total: totaisEvolucao.get(data),
    })),
  };
}

async function gerarRelatorio({ usuario, inicio, fim }) {
  if (!usuario) {
    throw criarErro("Usuário não autenticado", 401);
  }

  if (usuario.perfil !== "administrador") {
    throw criarErro("Acesso restrito ao administrador", 403);
  }

  const periodo = validarPeriodoRelatorio(inicio, fim, new Date());

  let usuarios;
  let ocorrencias;
  let areas;
  let eventos;
  let tipos;
  try {
    [usuarios, ocorrencias, areas, eventos, tipos] = await Promise.all([
      usuarioRepository.listar(),
      ocorrenciaRepository.listar(),
      areaRepository.listar(),
      eventoRepository.listar(),
      tiposRepository.listar(),
    ]);
  } catch {
    throw criarErro("Não foi possível gerar o relatório", 500);
  }

  const usuariosNoPeriodo = usuarios.filter((usuario) =>
    estaNoPeriodo(usuario.criadoEm, periodo),
  );
  const ocorrenciasNoPeriodo = ocorrencias.filter(
    (ocorrencia) =>
      ocorrenciaContabilizavel(ocorrencia) &&
      estaNoPeriodo(ocorrencia.criadaEm, periodo),
  );
  const eventosNoPeriodo = eventos.filter(
    (evento) =>
      tiposEventosRelatorio.has(evento.tipo) &&
      estaNoPeriodo(evento.criadaEm, periodo),
  );

  if (
    usuariosNoPeriodo.length === 0 &&
    ocorrenciasNoPeriodo.length === 0 &&
    eventosNoPeriodo.length === 0
  ) {
    return {
      vazio: true,
      mensagem: "Não há registros no período.",
    };
  }

  const totaisPorTipo = new Map(tipos.map((tipo) => [tipo, 0]));
  const totaisPorStatus = new Map(statusRelatorio.map((status) => [status, 0]));
  const totaisPorArea = new Map(areas.map((area) => [area.id, 0]));

  for (const ocorrencia of ocorrenciasNoPeriodo) {
    totaisPorTipo.set(ocorrencia.tipo, (totaisPorTipo.get(ocorrencia.tipo) || 0) + 1);

    const status = normalizarStatusRelatorio(ocorrencia.status);
    totaisPorStatus.set(status, totaisPorStatus.get(status) + 1);

    const area = encontrarArea(ocorrencia, areas);
    if (area) {
      totaisPorArea.set(area.id, totaisPorArea.get(area.id) + 1);
    }
  }

  const totalPesquisas = eventosNoPeriodo.filter(
    (evento) => evento.tipo === "pesquisa",
  ).length;
  const totalAcessos = eventosNoPeriodo.filter(
    (evento) => evento.tipo === "acesso",
  ).length;
  const usuariosAtivos = new Set(
    eventosNoPeriodo.map((evento) => evento.usuarioId).filter(Boolean),
  ).size;

  return {
    vazio: false,
    periodo,
    usuarios: {
      cadastrados: usuariosNoPeriodo.length,
      ativos: usuariosAtivos,
    },
    pesquisas: totalPesquisas,
    ocorrencias: {
      total: ocorrenciasNoPeriodo.length,
      porTipo: [...totaisPorTipo.keys()].map((tipo) => ({
        tipo,
        total: totaisPorTipo.get(tipo),
      })),
      porStatus: statusRelatorio.map((status) => ({
        status,
        total: totaisPorStatus.get(status),
      })),
    },
    utilizacao: {
      acessos: totalAcessos,
      pesquisas: totalPesquisas,
    },
    porRegiao: areas.map((area) => ({
      regiaoId: area.id,
      nome: area.nome,
      total: totaisPorArea.get(area.id),
    })),
  };
}

module.exports = { consultar, gerarRelatorio };
