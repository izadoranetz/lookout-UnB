jest.mock("dotenv", () => ({
  config: jest.fn(),
}));

jest.mock("../src/repositories/ocorrencias.repository", () => ({
  criar: jest.fn(),
  listar: jest.fn().mockResolvedValue([]),
}));

const request = require("supertest");
const app = require("../src/server");

describe("Verificação da API — GET /health", () => {
  it("retorna o estado de saúde da API", async () => {
    await request(app)
      .get("/health")
      .expect("Content-Type", /json/)
      .expect(200, { status: "ok" });
  });
});

describe("Ocorrências", () => {
  it("disponibiliza o histórico no servidor iniciado pela aplicação", async () => {
    await request(app)
      .get("/ocorrencias")
      .expect("Content-Type", /json/)
      .expect(200, []);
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
