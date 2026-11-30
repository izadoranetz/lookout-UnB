const areas = [
  {
    id: "darcy-ribeiro",
    nome: "Campus Darcy Ribeiro",
    centro: { latitude: -15.76, longitude: -47.87 },
    raioM: 2500,
  },
  {
    id: "gama",
    nome: "Campus Gama",
    centro: { latitude: -16.01, longitude: -48.06 },
    raioM: 2500,
  },
];

const ocorrencias = [
  {
    id: "ocorrencia-limite-ano",
    tipo: "Iluminação",
    descricao: "Ocorrência no limite anual",
    latitude: -15.76,
    longitude: -47.87,
    criadaEm: "2025-11-29T15:00:00.000Z",
  },
  {
    id: "ocorrencia-limite-mes",
    tipo: "Infraestrutura",
    descricao: "Ocorrência no limite mensal",
    latitude: -15.76,
    longitude: -47.87,
    criadaEm: "2026-10-30T15:00:00.000Z",
    status: "aberta",
  },
  {
    id: "ocorrencia-limite-semana",
    tipo: "Segurança",
    descricao: "Ocorrência no limite semanal",
    latitude: -16.01,
    longitude: -48.06,
    criadaEm: "2026-11-22T15:00:00.000Z",
    status: "em andamento",
  },
  {
    id: "ocorrencia-resolvida",
    tipo: "Limpeza",
    descricao: "Ocorrência resolvida",
    latitude: -15.76,
    longitude: -47.87,
    criadaEm: "2026-11-27T15:00:00.000Z",
    status: "resolvido",
  },
  {
    id: "ocorrencia-excluida",
    tipo: "Outro",
    descricao: "Ocorrência excluída",
    latitude: -15.76,
    longitude: -47.87,
    criadaEm: "2026-11-28T15:00:00.000Z",
    status: "aberta",
    excluida: true,
  },
  {
    id: "ocorrencia-sem-coordenadas",
    tipo: "Iluminação",
    descricao: "Ocorrência sem coordenadas",
    latitude: null,
    longitude: null,
    criadaEm: "2026-11-28T15:00:00.000Z",
  },
  {
    id: "ocorrencia-fora-das-areas",
    tipo: "Infraestrutura",
    descricao: "Ocorrência fora das áreas cadastradas",
    latitude: 0,
    longitude: 0,
    criadaEm: "2026-11-28T15:00:00.000Z",
  },
];

const usuarios = [
  {
    id: "usuario-comum",
    nomeUsuario: "joana",
    email: "joana@unb.br",
    perfil: "usuario",
    criadoEm: "2026-10-02T13:00:00.000Z",
  },
  {
    id: "administrador",
    nomeUsuario: "admin",
    email: "admin@unb.br",
    perfil: "administrador",
    criadoEm: "2026-11-10T13:00:00.000Z",
  },
];

const eventos = [
  {
    id: "evento-acesso-1",
    usuarioId: "usuario-comum",
    tipo: "acesso",
    criadaEm: "2026-11-21T10:00:00.000Z",
  },
  {
    id: "evento-pesquisa-1",
    usuarioId: "usuario-comum",
    tipo: "pesquisa",
    regiaoId: "darcy-ribeiro",
    criadaEm: "2026-11-21T10:05:00.000Z",
  },
  {
    id: "evento-acesso-2",
    usuarioId: "usuario-comum",
    tipo: "acesso",
    criadaEm: "2026-11-27T10:00:00.000Z",
  },
  {
    id: "evento-acesso-admin",
    usuarioId: "administrador",
    tipo: "acesso",
    criadaEm: "2026-11-27T11:00:00.000Z",
  },
];

module.exports = { areas, ocorrencias, usuarios, eventos };
