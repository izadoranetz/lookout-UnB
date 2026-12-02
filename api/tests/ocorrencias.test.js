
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

const { criarApp } = require("../src/app");
const app = criarApp({ autenticar: (req,_res,next)=>{req.user={id:"usuario-teste",perfil:"usuario"};next();} });
jest.spyOn(require("../src/modules/notifications"),"notifyNewOccurrence").mockResolvedValue([]);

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
      },
    ];

    ocorrenciaRepository.listar.mockResolvedValue(
      ocorrencias
    );

    const response = await request(app).get("/ocorrencias");

    expect(response.status).toBe(200);
    expect(response.body).toEqual([expect.objectContaining(ocorrencias[0])]);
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
      .toHaveBeenCalledWith(expect.objectContaining({id:response.body.id,userId:"usuario-teste",tipo:response.body.tipo,descricao:response.body.descricao}));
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
