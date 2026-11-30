const request = require("supertest");

jest.mock("../src/repositories/ocorrencias.repository", () => ({
  criar: jest.fn(),
  listar: jest.fn(),
}));

jest.mock("../src/repositories/usuarios.repository", () => ({
  obterPorNomeUsuario: jest.fn(),
}));

const app = require("../src/app");
const ocorrenciaRepository = require("../src/repositories/ocorrencias.repository");
const usuarioRepository = require("../src/repositories/usuarios.repository");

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
      { id: "1", tipo: "Limpeza", descricao: "Lixo acumulado" },
    ];
    ocorrenciaRepository.listar.mockResolvedValue(ocorrencias);

    const response = await request(app).get("/ocorrencias");

    expect(response.status).toBe(200);
    expect(response.body).toEqual(ocorrencias);
  });

  it("cria uma ocorrência válida", async () => {
    ocorrenciaRepository.criar.mockResolvedValue(undefined);
    usuarioRepository.obterPorNomeUsuario.mockResolvedValue({
      nomeUsuario: "joana",
    });

    const response = await request(app)
      .post("/ocorrencias")
      .send({
        tipo: "  Iluminação ",
        descricao: "  Rua escura  ",
        latitude: -15.8,
        longitude: -48.0,
        nomeUsuario: "joana",
      });

    expect(response.status).toBe(201);
    expect(response.body).toMatchObject({
      tipo: "Iluminação",
      descricao: "Rua escura",
      latitude: -15.8,
      longitude: -48.0,
      nomeUsuario: "joana",
    });
    expect(response.body.id).toEqual(expect.any(String));
    expect(response.body.criadaEm).toEqual(expect.any(String));
    expect(ocorrenciaRepository.criar).toHaveBeenCalledWith(response.body);
  });

  it("salva nomeUsuario nulo quando a requisição não identifica um usuário", async () => {
    ocorrenciaRepository.criar.mockResolvedValue(undefined);

    const response = await request(app).post("/ocorrencias").send({
      tipo: "Limpeza",
      descricao: "Lixo acumulado",
    });

    expect(response.status).toBe(201);
    expect(response.body.nomeUsuario).toBeNull();
  });

  it("rejeita nomeUsuario que não existe no cadastro", async () => {
    usuarioRepository.obterPorNomeUsuario.mockResolvedValue(null);

    const response = await request(app).post("/ocorrencias").send({
      tipo: "Limpeza",
      descricao: "Lixo acumulado",
      nomeUsuario: "desconhecido",
    });

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: "Usuário não encontrado" });
    expect(ocorrenciaRepository.criar).not.toHaveBeenCalled();
  });

  it.each([
    [{ tipo: "Tipo inválido", descricao: "Descrição válida" }, "Tipo de ocorrência inválido"],
    [{ tipo: "Limpeza", descricao: "   " }, "Descrição é obrigatória"],
  ])("rejeita dados inválidos com erro 400", async (dados, mensagem) => {
    const response = await request(app).post("/ocorrencias").send(dados);

    expect(response.status).toBe(400);
    expect(response.body).toEqual({ error: mensagem });
    expect(ocorrenciaRepository.criar).not.toHaveBeenCalled();
  });
});
