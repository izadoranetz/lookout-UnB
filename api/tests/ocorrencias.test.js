
const request = require("supertest");
const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

jest.mock("../src/repositories/ocorrencias.repository", () => ({
  criar: jest.fn(),
  listar: jest.fn(),
  atualizar: jest.fn(),
}));

// Base temporária e isolada para os testes.
const pastaTemporaria = fs.mkdtempSync(
  path.join(os.tmpdir(), "lookout-ocorrencias-")
);

const caminhoConfiguracoes = path.join(
  pastaTemporaria,
  "configuracoes.json"
);

fs.writeFileSync(
  caminhoConfiguracoes,
  JSON.stringify({
    tipos: [
      {
        id: "tipo-1",
        nome: "Iluminação",
        ativo: true,
      },
      {
        id: "tipo-2",
        nome: "Limpeza",
        ativo: true,
      },
    ],
    areas: [
      {
        id: "area-1",
        nome: "Área de teste",
        latitude: -15.8,
        longitude: -48.0,
        raioMetros: 1000,
        ativo: true,
      },
    ],
  }),
  "utf8"
);

// Utiliza o módulo real de configurações,
// alterando somente o caminho da base de dados.
const configuracoesModule = require(
  "../src/modules/admin/configuracoesModule"
);

const criarModuloOriginal =
  configuracoesModule.criarModuloConfiguracoes;

jest
  .spyOn(configuracoesModule, "criarModuloConfiguracoes")
  .mockImplementation((opcoes = {}) =>
    criarModuloOriginal({
      ...opcoes,
      caminhoArquivo: caminhoConfiguracoes,
    })
  );

const app = require("../src/app");

const ocorrenciaRepository = require(
  "../src/repositories/ocorrencias.repository"
);

afterAll(() => {
  jest.restoreAllMocks();

  fs.rmSync(pastaTemporaria, {
    recursive: true,
    force: true,
  });
});

describe("API", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("retorna o status de saúde da API", async () => {
    const response = await request(app).get("/health");

    expect(response.status).toBe(200);
    expect(response.body).toEqual({ status: "ok" });
  });
});

describe("ocorrências", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("lista as ocorrências retornadas pelo repositório", async () => {
    const ocorrencias = [
      {
        id: "1",
        tipo: "Limpeza",
        descricao: "Lixo acumulado",
        userId: "usuario-teste",
      },
      {
        id: "2",
        tipo: "Iluminação",
        descricao: "Registro de outra pessoa",
        userId: "outro-usuario",
      },
    ];

    ocorrenciaRepository.listar.mockResolvedValue(
      ocorrencias
    );

    const appAutenticado = require("../src/app").criarApp({
      autenticar: (request, _response, next) => {
        request.user = { id: "usuario-teste" };
        next();
      },
    });
    const response = await request(appAutenticado).get("/ocorrencias");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([ocorrencias[0]]);
  });

  it("não lista ocorrências sem identidade autenticada", async () => {
    const response = await request(app).get("/ocorrencias");

    expect(response.status).toBe(401);
    expect(response.body).toEqual({
      error: "Não autenticado",
    });
    expect(ocorrenciaRepository.listar).not.toHaveBeenCalled();
  });

  it("cria uma ocorrência válida", async () => {
    ocorrenciaRepository.criar.mockResolvedValue(undefined);

    const response = await request(app)
      .post("/ocorrencias")
      .send({
        tipo: "  Iluminação ",
        descricao: "  Rua escura  ",
        latitude: -15.8,
        longitude: -48.0,
      });

    expect(response.status).toBe(201);

    expect(response.body).toMatchObject({
      tipo: "Iluminação",
      tipoId: "tipo-1",
      descricao: "Rua escura",
      latitude: -15.8,
      longitude: -48.0,
      status: "aberta",
      areaId: "area-1",
    });

    expect(response.body.id).toEqual(expect.any(String));

    expect(response.body.criadaEm).toEqual(
      expect.any(String)
    );

    expect(response.body.statusAtualizadoEm).toBe(
      response.body.criadaEm
    );

    expect(ocorrenciaRepository.criar)
      .toHaveBeenCalledWith(response.body);
  });

  it.each([
    [
      {
        tipo: "Tipo inválido",
        descricao: "Descrição válida",
      },
      "Tipo de ocorrência inválido",
    ],
    [
      {
        tipo: "Limpeza",
        descricao: "   ",
      },
      "Descrição é obrigatória",
    ],
  ])(
    "rejeita dados inválidos com erro 400",
    async (dados, mensagem) => {
      const response = await request(app)
        .post("/ocorrencias")
        .send(dados);

      expect(response.status).toBe(400);

      expect(response.body).toEqual({
        error: mensagem,
      });

      expect(ocorrenciaRepository.criar)
        .not.toHaveBeenCalled();
    }
  );
});
