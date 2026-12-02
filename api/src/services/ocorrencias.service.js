
const crypto = require("node:crypto");

const ocorrenciaRepository =
  require("../repositories/ocorrencias.repository");

const usuarioRepository =
  require("../repositories/usuarios.repository");

const {
  criarModuloConfiguracoes,
} = require("../modules/admin/configuracoesModule");

function criarErro(statusCode, mensagem) {
  const erro = new Error(mensagem);

  erro.statusCode = statusCode;

  return erro;
}

function criarServicoOcorrencias({
  repositorio,
  usuarioRepository,
  configuracoes,
  notificarNovaOcorrencia,
  registrarFalhaNotificacao = console.error,
  gerarId = crypto.randomUUID,
  agora = () => new Date(),
}) {
  async function criar(
    data,
    nomeUsuario = null,
    userIdAutenticado = null
  ) {
    if (
      !data ||
      typeof data !== "object" ||
      Array.isArray(data)
    ) {
      throw criarErro(
        400,
        "Dados da ocorrência são obrigatórios"
      );
    }

    const tipo =
      typeof data.tipo === "string"
        ? data.tipo.trim()
        : "";

    const descricao =
      typeof data.descricao === "string"
        ? data.descricao.trim()
        : "";

    const tiposAtivos =
      await configuracoes.listarTiposAtivos();

    const tipoCadastrado =
      tiposAtivos.find(
        item => item.nome === tipo
      );

    if (!tipoCadastrado) {
      throw criarErro(
        400,
        "Tipo de ocorrência inválido"
      );
    }

    if (!descricao) {
      throw criarErro(
        400,
        "Descrição é obrigatória"
      );
    }

    const area =
      await configuracoes.validarLocalizacao(
        data.latitude,
        data.longitude
      );

    let nomeUsuarioAssociado = null;

    if (nomeUsuario) {
      const usuario =
        await usuarioRepository
          .obterPorNomeUsuario(
            String(nomeUsuario).trim()
          );

      if (!usuario) {
        throw criarErro(
          400,
          "Usuário não encontrado"
        );
      }

      nomeUsuarioAssociado =
        usuario.nomeUsuario;
    }

    const dataAtual =
      agora().toISOString();

    const ocorrencia = {
      id: gerarId(),

      tipo: tipoCadastrado.nome,
      tipoId: tipoCadastrado.id,

      descricao,

      latitude: data.latitude,
      longitude: data.longitude,

      criadaEm: dataAtual,

      nomeUsuario: nomeUsuarioAssociado,

      status: "aberta",
      areaId: area.id,
      statusAtualizadoEm: dataAtual,
    };

    // A identidade deve vir da sessão autenticada,
    // nunca diretamente do corpo da requisição.
    if (userIdAutenticado != null) {
      ocorrencia.userId =
        String(userIdAutenticado);
    }

    await repositorio.criar(
      ocorrencia
    );

    // US11: somente após persistir a ocorrência.
    if (
      ocorrencia.userId &&
      typeof notificarNovaOcorrencia === "function"
    ) {
      try {
        await notificarNovaOcorrencia({
          id: ocorrencia.id,
          type: ocorrencia.tipo,
          status: ocorrencia.status,
          lat: ocorrencia.latitude,
          lng: ocorrencia.longitude,
          userId: ocorrencia.userId,
        });
      } catch (erro) {
        registrarFalhaNotificacao(erro);
      }
    }

    return ocorrencia;
  }

  async function listar() {
    return repositorio.listar();
  }

  async function listarDoUsuario(userId) {
    if (userId == null) {
      throw criarErro(401, "Não autenticado");
    }

    const ocorrencias = await repositorio.listar();
    return ocorrencias.filter(
      ocorrencia => String(ocorrencia.userId) === String(userId)
    );
  }

  return {
    criar,
    listar,
    listarDoUsuario,
  };
}

const configuracoes =
  criarModuloConfiguracoes().servico;

const servico = criarServicoOcorrencias({
  repositorio: ocorrenciaRepository,
  usuarioRepository,
  configuracoes,

  notificarNovaOcorrencia: ocorrencia =>
    require("../modules/notifications")
      .notifyNewOccurrence(ocorrencia),
});

module.exports = {
  ...servico,
  criarServicoOcorrencias,
};
