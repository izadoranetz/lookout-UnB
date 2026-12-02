const STATUS = Object.freeze(['aberta', 'em_andamento', 'resolvido']);

class ErroAdmin extends Error {
  constructor(statusCode, message) {
    super(message);
    this.statusCode = statusCode;
  }
}

function exigirAdmin(usuario) {
  if (!usuario?.id) throw new ErroAdmin(401, 'Não autenticado');
  if (usuario.perfil !== 'administrador') throw new ErroAdmin(403, 'Acesso negado');
}

function pertenceAJurisdicao(usuario, ocorrencia) {
  if (usuario.todasAreas === true) return true;
  return Array.isArray(usuario.areasIds) && ocorrencia.areaId != null &&
    usuario.areasIds.includes(ocorrencia.areaId);
}

function disponivel(ocorrencia) {
  return ocorrencia && !ocorrencia.excluida && !ocorrencia.deleted && ocorrencia.status !== 'excluida';
}

// UC08: aberta -> em_andamento ou resolvido; em_andamento -> resolvido.
function criarServicoAdmin({repositorio, notificar, registrarFalhaNotificacao = console.error, agora = () => new Date()}) {
  if (typeof notificar !== 'function') throw new TypeError('Dependência de notificação obrigatória');
  async function dashboard(usuario, status) {
    exigirAdmin(usuario);
    if (status !== undefined && !STATUS.includes(status)) throw new ErroAdmin(400, 'Filtro de status inválido');
    const todas = await repositorio.listar();
    const ocorrencias = todas.filter(o => disponivel(o) && pertenceAJurisdicao(usuario, o));
    const contagem = {aberta:0, em_andamento:0, resolvido:0};
    for (const o of ocorrencias) {
      if (!STATUS.includes(o.status)) throw new ErroAdmin(409, 'Ocorrência com status inválido ou não migrado');
      contagem[o.status]++;
    }
    return {contagem, ocorrencias: status === undefined ? ocorrencias : ocorrencias.filter(o => o.status === status)};
  }
  async function alterarStatus(usuario, id, status) {
    exigirAdmin(usuario);
    if (!STATUS.includes(status)) throw new ErroAdmin(400, 'Status inválido');
    // O repositório deve aplicar a transformação e persistir sob a mesma trava de escrita.
    const resultado = await repositorio.atualizar(id, ocorrencia => {
      if (!disponivel(ocorrencia)) throw new ErroAdmin(404, 'Ocorrência não disponível');
      if (!pertenceAJurisdicao(usuario, ocorrencia)) throw new ErroAdmin(403, 'Ocorrência fora da jurisdição');
      if (!STATUS.includes(ocorrencia.status)) throw new ErroAdmin(409, 'Status atual inválido');
      if (ocorrencia.status === status) return {alterada:false, ocorrencia};
      if (STATUS.indexOf(status) < STATUS.indexOf(ocorrencia.status)) throw new ErroAdmin(409, 'Transição de status não permitida');
      return {alterada:true, ocorrencia:{...ocorrencia,status,statusAtualizadoEm:agora().toISOString()}};
    });
    if (resultado.alterada) {
      const o = resultado.ocorrencia;
      try {
        await notificar({id:o.id, type:o.tipo, status:o.status});
      } catch (erro) {
        registrarFalhaNotificacao(erro);
        // O status já foi salvo. A recuperação/reenvio cabe ao módulo de notificações.
      }
    }
    return resultado;
  }
  return {dashboard, alterarStatus};
}
module.exports = {STATUS, ErroAdmin, criarServicoAdmin};
