jest.mock("../../src/repositories/ocorrencias.repository");
jest.mock("../../src/repositories/eventos.repository");

const ocorrenciaRepository = require("../../src/repositories/ocorrencias.repository");
const eventoRepository = require("../../src/repositories/eventos.repository");
const estatisticasService = require("../../src/services/estatisticas.service");

describe("TD13 - Consultar estatísticas (UC07, US12)", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: new Date("2026-11-29T15:00:00Z") });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("TD13-R1: usuário não logado -> 401 e não registra evento", async () => {
    await expect(
      estatisticasService.consultar({
        usuario: null,
        regiaoId: "darcy-ribeiro",
        periodo: "mes",
      }),
    ).rejects.toMatchObject({ statusCode: 401 });

    expect(ocorrenciaRepository.listar).not.toHaveBeenCalled();
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });
});
