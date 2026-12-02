
const request = require("supertest");

const app = require("../src/app");
const { criarApp } = app;

const ocorrenciaRepository = require(
  "../src/repositories/ocorrencias.repository"
);

const ocorrenciaService = require(
  "../src/services/ocorrencias.service"
);

const estatisticasService = require(
  "../src/services/estatisticas.service"
);

const notificacoes = require(
  "../src/modules/notifications"
);

const administrador = {
  id: "admin-teste",
  perfil: "administrador",
  areasIds: ["darcy-ribeiro"],
};

function appAutenticado(usuario) {
  return criarApp({
    autenticar: (req, _res, next) => {
      req.user = usuario;
      next();
    },
  });
}

afterEach(() => {
  jest.restoreAllMocks();
});

describe("integração do servidor", () => {
  it("protege o painel sem autenticação", async () => {
    const resposta = await request(app)
      .get("/admin/dashboard")
      .set("x-user-id", administrador.id);

    expect(resposta.status).toBe(401);
  });

  it("não aceita identidade simulada nas notificações", async () => {
    const resposta = await request(app)
      .get("/me/notifications")
      .set("x-user-id", administrador.id);

    expect(resposta.status).toBe(401);
  });

  it("disponibiliza o painel para administradores autenticados", async () => {
    jest.spyOn(ocorrenciaRepository, "listar")
      .mockResolvedValue([]);

    const resposta = await request(
      appAutenticado(administrador)
    ).get("/admin/dashboard");

    expect(resposta.status).toBe(200);

    expect(resposta.body.contagem).toEqual({
      aberta: 0,
      em_andamento: 0,
      resolvido: 0,
    });
  });

  it("impede usuários comuns de acessar o painel", async () => {
    const resposta = await request(
      appAutenticado({
        id: "usuario-teste",
        perfil: "usuario",
      })
    ).get("/admin/dashboard");

    expect(resposta.status).toBe(403);
  });

  it("rejeita middleware que não estabelece uma identidade", async () => {
    const aplicacao = criarApp({
      autenticar: (_req, _res, next) => next(),
    });

    const resposta = await request(aplicacao)
      .get("/me/notifications")
      .set("x-user-id", administrador.id);

    expect(resposta.status).toBe(401);
  });

  it("utiliza a identidade autenticada nas notificações", async () => {
    const listar = jest
      .spyOn(notificacoes.notificationService, "listForUser")
      .mockResolvedValue([]);

    const resposta = await request(
      appAutenticado(administrador)
    ).get("/me/notifications");

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual({
      notifications: [],
    });

    expect(listar).toHaveBeenCalledWith(
      administrador.id
    );
  });

  it("associa a ocorrência ao usuário autenticado", async () => {
    const criar = jest
      .spyOn(ocorrenciaService, "criar")
      .mockResolvedValue({ id: "ocorrencia-teste" });

    const dados = {
      tipo: "Limpeza",
      descricao: "Lixo acumulado",
      latitude: -15.76,
      longitude: -47.87,
      userId: "identidade-falsa",
    };

    const resposta = await request(
      appAutenticado(administrador)
    ).post("/ocorrencias").send(dados);

    expect(resposta.status).toBe(201);

    expect(criar).toHaveBeenCalledWith(
      dados,
      null,
      administrador.id
    );
  });

  it("lista somente ocorrências do usuário autenticado", async () => {
    jest.spyOn(ocorrenciaRepository, "listar")
      .mockResolvedValue([
        {
          id: "ocorrencia-propria",
          userId: administrador.id,
        },
        {
          id: "ocorrencia-alheia",
          userId: "outro-usuario",
        },
        {
          id: "ocorrencia-legada",
        },
      ]);

    const resposta = await request(
      appAutenticado(administrador)
    ).get("/ocorrencias");

    expect(resposta.status).toBe(200);
    expect(resposta.body).toEqual([
      {
        id: "ocorrencia-propria",
        userId: administrador.id,
      },
    ]);
  });

  it("preserva a identidade esperada pelas estatísticas", async () => {
    const consultar = jest
      .spyOn(estatisticasService, "consultar")
      .mockResolvedValue({ vazio: true });

    const resposta = await request(
      appAutenticado(administrador)
    ).get("/estatisticas?periodo=mes");

    expect(resposta.status).toBe(200);

    expect(consultar).toHaveBeenCalledWith(
      expect.objectContaining({
        usuario: administrador,
        periodo: "mes",
      })
    );
  });
});
