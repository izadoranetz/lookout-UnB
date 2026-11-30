const express = require("express");
const request = require("supertest");

const app = require("../../src/server");
const estatisticasService = require("../../src/services/estatisticas.service");
const fixtures = require("../../test-support/fixtures");

function criarAppAutenticado(usuario) {
  const appAutenticado = express();
  appAutenticado.use((request, _response, next) => {
    request.usuario = usuario;
    next();
  });
  appAutenticado.use(app);
  return appAutenticado;
}

describe("Rotas de estatísticas e relatório", () => {
  afterEach(() => {
    jest.restoreAllMocks();
  });

  it("GET /estatisticas sem usuário responde 401", async () => {
    await request(app)
      .get("/estatisticas?regiaoId=darcy-ribeiro&periodo=mes")
      .expect(401, { error: "Usuário não autenticado" });
  });

  it("GET /admin/relatorio sem usuário responde 401", async () => {
    await request(app)
      .get("/admin/relatorio?inicio=2026-11-01&fim=2026-11-29")
      .expect(401, { error: "Usuário não autenticado" });
  });

  it("GET /estatisticas encaminha usuário e filtros ao serviço", async () => {
    const usuario = fixtures.usuarios[0];
    const resultado = {
      vazio: true,
      mensagem: "Não há ocorrências no período.",
      porRegiao: [],
      evolucao: [],
    };
    const consultar = jest
      .spyOn(estatisticasService, "consultar")
      .mockResolvedValue(resultado);

    await request(criarAppAutenticado(usuario))
      .get("/estatisticas?regiaoId=darcy-ribeiro&periodo=mes")
      .expect(200, resultado);

    expect(consultar).toHaveBeenCalledWith({
      usuario,
      regiaoId: "darcy-ribeiro",
      periodo: "mes",
    });
  });

  it("GET /admin/relatorio encaminha usuário e datas ao serviço", async () => {
    const usuario = fixtures.usuarios[1];
    const resultado = {
      vazio: true,
      mensagem: "Não há registros no período.",
    };
    const gerarRelatorio = jest
      .spyOn(estatisticasService, "gerarRelatorio")
      .mockResolvedValue(resultado);

    await request(criarAppAutenticado(usuario))
      .get("/admin/relatorio?inicio=2026-11-01&fim=2026-11-29")
      .expect(200, resultado);

    expect(gerarRelatorio).toHaveBeenCalledWith({
      usuario,
      inicio: "2026-11-01",
      fim: "2026-11-29",
    });
  });
});
