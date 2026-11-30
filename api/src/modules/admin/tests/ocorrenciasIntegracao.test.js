
const {
  criarServicoOcorrencias,
} = require("../../../services/ocorrencias.service");

const {
  criarServicoConfiguracoes,
} = require("../configuracoesAdmin");

const dadosValidos = {
  tipo: "Acessibilidade",
  descricao: "Rampa danificada",
  latitude: -15.763,
  longitude: -47.870,
};

const area = {
  id: "area-1",
  nome: "Campus Darcy Ribeiro",
  latitude: -15.763,
  longitude: -47.870,
  raioMetros: 1000,
  ativo: true,
};

let repositorio;
let usuarioRepository;
let configuracoes;
let servico;

beforeEach(() => {
  repositorio = {
    criar: jest.fn(async ocorrencia => ocorrencia),
    listar: jest.fn(async () => []),
  };

  usuarioRepository = {
    obterPorNomeUsuario: jest.fn(async () => ({
      nomeUsuario: "usuario-teste",
    })),
  };

  configuracoes = criarServicoConfiguracoes({
    repositorio: {
      ler: jest.fn(async () => ({
        tipos: [
          {
            id: "tipo-1",
            nome: "Acessibilidade",
            ativo: true,
          },
          {
            id: "tipo-2",
            nome: "Limpeza",
            ativo: false,
          },
        ],
        areas: [area],
      })),
    },
  });

  servico = criarServicoOcorrencias({
    repositorio,
    usuarioRepository,
    configuracoes,
    gerarId: () => "oc-1",
    agora: () => new Date(
      "2026-11-30T12:00:00.000Z"
    ),
  });
});

describe("Integração do cadastro de ocorrências com US8 e US13", () => {
  test("cadastra ocorrência utilizando tipo dinâmico, área e status inicial", async () => {
    const resultado = await servico.criar(
      dadosValidos,
      "usuario-teste"
    );

    expect(resultado).toMatchObject({
      id: "oc-1",
      tipo: "Acessibilidade",
      tipoId: "tipo-1",
      descricao: "Rampa danificada",
      latitude: -15.763,
      longitude: -47.870,
      status: "aberta",
      areaId: "area-1",
      nomeUsuario: "usuario-teste",
      criadaEm: "2026-11-30T12:00:00.000Z",
      statusAtualizadoEm:
        "2026-11-30T12:00:00.000Z",
    });

    expect(repositorio.criar)
      .toHaveBeenCalledWith(resultado);
  });

  test("preserva a associação opcional ao usuário existente", async () => {
    const resultado =
      await servico.criar(dadosValidos);

    expect(resultado.nomeUsuario)
      .toBeNull();

    expect(
      usuarioRepository.obterPorNomeUsuario
    ).not.toHaveBeenCalled();
  });

  test("recusa um tipo não cadastrado", async () => {
    await expect(
      servico.criar({
        ...dadosValidos,
        tipo: "Tipo inexistente",
      })
    ).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("recusa um tipo desativado", async () => {
    await expect(
      servico.criar({
        ...dadosValidos,
        tipo: "Limpeza",
      })
    ).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("recusa localização fora das áreas cadastradas", async () => {
    await expect(
      servico.criar({
        ...dadosValidos,
        latitude: -20,
        longitude: -40,
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Localização fora das áreas permitidas",
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("recusa coordenadas inválidas", async () => {
    await expect(
      servico.criar({
        ...dadosValidos,
        latitude: null,
      })
    ).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("preserva a validação de usuário existente", async () => {
    usuarioRepository.obterPorNomeUsuario
      .mockResolvedValue(null);

    await expect(
      servico.criar(
        dadosValidos,
        "usuario-inexistente"
      )
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Usuário não encontrado",
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("preserva a obrigatoriedade da descrição", async () => {
    await expect(
      servico.criar({
        ...dadosValidos,
        descricao: "   ",
      })
    ).rejects.toMatchObject({
      statusCode: 400,
      message: "Descrição é obrigatória",
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });

  test("preserva a listagem de ocorrências", async () => {
    const registros = [
      {
        id: "oc-1",
        ...dadosValidos,
        status: "aberta",
        areaId: "area-1",
      },
    ];

    repositorio.listar
      .mockResolvedValue(registros);

    expect(await servico.listar())
      .toEqual(registros);

    expect(repositorio.listar)
      .toHaveBeenCalledTimes(1);
  });

  test("recusa uma requisição sem dados", async () => {
    await expect(
      servico.criar(null)
    ).rejects.toMatchObject({
      statusCode: 400,
    });

    expect(repositorio.criar)
      .not.toHaveBeenCalled();
  });
});
