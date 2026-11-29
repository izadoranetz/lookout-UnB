jest.mock("../../src/repositories/ocorrencias.repository");
jest.mock("../../src/repositories/eventos.repository");
jest.mock("../../src/repositories/areas.repository");

const ocorrenciaRepository = require("../../src/repositories/ocorrencias.repository");
const eventoRepository = require("../../src/repositories/eventos.repository");
const areaRepository = require("../../src/repositories/areas.repository");
const estatisticasService = require("../../src/services/estatisticas.service");
const fixtures = require("../../test-support/fixtures");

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

  it("TD13-R2: servidor indisponível -> 500 sem expor erro do sistema", async () => {
    ocorrenciaRepository.listar.mockRejectedValue(new Error("ENOENT"));

    const error = await estatisticasService
      .consultar({
        usuario: { id: "usuario-comum", perfil: "usuario" },
        regiaoId: "darcy-ribeiro",
        periodo: "mes",
      })
      .catch((rejectedError) => rejectedError);

    expect(ocorrenciaRepository.listar).toHaveBeenCalledTimes(1);
    expect(error).toMatchObject({ statusCode: 500 });
    expect(error.message).not.toContain("ENOENT");
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });

  it("TD13-R3: sem ocorrências -> resposta vazia e registra pesquisa", async () => {
    ocorrenciaRepository.listar.mockResolvedValue([]);
    eventoRepository.criar.mockRejectedValue(new Error("EACCES"));
    const logError = jest.spyOn(console, "error").mockImplementation(() => {});
    let resultado;

    try {
      resultado = await estatisticasService.consultar({
        usuario: { id: "usuario-comum", perfil: "usuario" },
        regiaoId: "darcy-ribeiro",
        periodo: "mes",
      });

      expect(logError).toHaveBeenCalledWith(
        "Falha ao registrar evento de uso",
        expect.any(Error),
      );
    } finally {
      logError.mockRestore();
    }

    expect(resultado).toEqual({
      vazio: true,
      mensagem: "Não há ocorrências no período.",
      porRegiao: [],
      evolucao: [],
    });
    expect(ocorrenciaRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.criar).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId: "usuario-comum",
        tipo: "pesquisa",
        regiaoId: "darcy-ribeiro",
        criadaEm: "2026-11-29T15:00:00.000Z",
      }),
    );
  });

  it("TD13-R4: com ocorrências -> retorna totais por região e evolução", async () => {
    ocorrenciaRepository.listar.mockResolvedValue(fixtures.ocorrencias);
    areaRepository.listar.mockResolvedValue(fixtures.areas);

    const resultado = await estatisticasService.consultar({
      usuario: { id: "usuario-comum", perfil: "usuario" },
      regiaoId: "darcy-ribeiro",
      periodo: "mes",
    });

    expect(resultado).toMatchObject({
      vazio: false,
      regiao: { id: "darcy-ribeiro", nome: "Campus Darcy Ribeiro" },
      periodo: "mes",
      porRegiao: [
        { regiaoId: "darcy-ribeiro", nome: "Campus Darcy Ribeiro", total: 2 },
        { regiaoId: "gama", nome: "Campus Gama", total: 1 },
      ],
    });
    expect(resultado.evolucao).toHaveLength(31);
    expect(resultado.evolucao).toContainEqual({
      data: "2026-10-30",
      total: 1,
    });
    expect(resultado.evolucao).toContainEqual({
      data: "2026-11-01",
      total: 0,
    });
    expect(resultado.evolucao).toContainEqual({
      data: "2026-11-27",
      total: 1,
    });
    expect(resultado.evolucao).toContainEqual({
      data: "2026-11-28",
      total: 0,
    });
    expect(ocorrenciaRepository.listar).toHaveBeenCalledTimes(1);
    expect(areaRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.criar).toHaveBeenCalledWith(
      expect.objectContaining({
        usuarioId: "usuario-comum",
        tipo: "pesquisa",
        regiaoId: "darcy-ribeiro",
        criadaEm: "2026-11-29T15:00:00.000Z",
      }),
    );
  });
});
