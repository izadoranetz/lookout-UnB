
const crypto = require("node:crypto");
const { validarAnexo, persistirAnexo, descartarAnexo } = require("../lib/anexos");

const ocorrenciaRepository =
  require("../repositories/ocorrencias.repository");

const usuarioRepository =
  require("../repositories/usuarios.repository");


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

    if (descricao.length > 4000) throw criarErro(400, "Descrição muito longa (máximo 4000 caracteres)");
    const anexo = validarAnexo(data.anexo);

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

    if (anexo) ocorrencia.anexo = await persistirAnexo(anexo);

    // A identidade deve vir da sessão autenticada,
    // nunca diretamente do corpo da requisição.
    if (userIdAutenticado != null) {
      ocorrencia.userId =
        String(userIdAutenticado);
    }

    try { await repositorio.criar(ocorrencia); }
    catch (erro) { await descartarAnexo(ocorrencia.anexo).catch(registrarFalhaNotificacao); throw erro; }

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

  return {
    criar,
    listar,
  };
}

const obterConfiguracoes = () => require("../modules/admin/configuracoesModule").criarModuloConfiguracoes().servico;
const configuracoes = {
  listarTiposAtivos: (...args) => obterConfiguracoes().listarTiposAtivos(...args),
  validarLocalizacao: (...args) => obterConfiguracoes().validarLocalizacao(...args),
};

const servico = criarServicoOcorrencias({
  repositorio: ocorrenciaRepository,
  usuarioRepository,
  configuracoes,

  notificarNovaOcorrencia: async ocorrencia => {
    const tipo = (await configuracoes.listarTiposAtivos()).find(t=>t.nome===ocorrencia.type);
    return require("../modules/notifications").notifyNewOccurrence({...ocorrencia, tipoId:tipo?.id});
  },
});

module.exports = {
  ...servico,
  criarServicoOcorrencias,
};
