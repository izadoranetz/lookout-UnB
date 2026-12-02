jest.mock("dotenv", () => ({
  config: jest.fn(),
}));

const request = require("supertest");
const jwt = require("jsonwebtoken");
const notificacoes = require("../src/modules/notifications");
const jwtSecretOriginal = process.env.JWT_SECRET;
const JWT_SECRET_TESTE = "segredo-de-teste";
process.env.JWT_SECRET = JWT_SECRET_TESTE;
const app = require("../src/server");

afterEach(() => {
  jest.restoreAllMocks();
});

afterAll(() => {
  if (jwtSecretOriginal === undefined) {
    delete process.env.JWT_SECRET;
  } else {
    process.env.JWT_SECRET = jwtSecretOriginal;
  }
});

describe("Verificação da API — GET /health", () => {
  it("retorna o estado de saúde da API", async () => {
    await request(app)
      .get("/health")
      .expect("Content-Type", /json/)
      .expect(200, { status: "ok" });
  });
});

describe("Autenticação das rotas privadas", () => {
  it("rejeita chamadas sem JWT", async () => {
    await request(app)
      .get("/me/notifications")
      .expect(401, { error: "Token ausente" });
  });

  it("usa a identidade do JWT ao listar notificações", async () => {
    const listar = jest
      .spyOn(notificacoes.notificationService, "listForUser")
      .mockResolvedValue([]);
    const token = jwt.sign(
      { id: "usuario-teste", perfil: "usuario" },
      JWT_SECRET_TESTE,
    );

    await request(app)
      .get("/me/notifications")
      .set("Authorization", `Bearer ${token}`)
      .expect(200, { notifications: [] });

    expect(listar).toHaveBeenCalledWith("usuario-teste");
  });
});

describe("Documentação da API", () => {
  it("disponibiliza a especificação OpenAPI em JSON", async () => {
    const response = await request(app)
      .get("/api-docs.json")
      .expect("Content-Type", /json/)
      .expect(200);

    expect(response.body.openapi).toBe("3.1.0");
    expect(response.body.paths["/health"].get.operationId).toBe("getHealth");
  });

  it("disponibiliza a interface do Swagger UI", async () => {
    const response = await request(app).get("/api-docs/").expect(200);

    expect(response.text).toContain("swagger-ui");
  });
});
