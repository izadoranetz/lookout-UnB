jest.mock("../../src/repositories/usuarios.repository");
jest.mock("../../src/repositories/ocorrencias.repository");
jest.mock("../../src/repositories/areas.repository");
jest.mock("../../src/repositories/eventos.repository");

const usuarioRepository = require("../../src/repositories/usuarios.repository");
const ocorrenciaRepository = require("../../src/repositories/ocorrencias.repository");
const areaRepository = require("../../src/repositories/areas.repository");
const eventoRepository = require("../../src/repositories/eventos.repository");
const estatisticasService = require("../../src/services/estatisticas.service");
const fixtures = require("../../test-support/fixtures");

describe("TD15 - Gerar relatório (UC12, US14)", () => {
  beforeEach(() => {
    jest.resetAllMocks();
    jest.useFakeTimers({ now: new Date("2026-11-29T15:00:00Z") });
  });

  afterEach(() => {
    jest.useRealTimers();
  });

  it("TD15-R1: usuário não administrador -> 403 e não consulta repositórios", async () => {
    await expect(
      estatisticasService.gerarRelatorio({
        usuario: fixtures.usuarios[0],
        inicio: "2026-11-01",
        fim: "2026-11-29",
      }),
    ).rejects.toMatchObject({ statusCode: 403 });

    expect(usuarioRepository.listar).not.toHaveBeenCalled();
    expect(ocorrenciaRepository.listar).not.toHaveBeenCalled();
    expect(areaRepository.listar).not.toHaveBeenCalled();
    expect(eventoRepository.listar).not.toHaveBeenCalled();
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });

  it("TD15-R2: período inválido -> 400 e não consulta repositórios", async () => {
    const periodosInvalidos = [
      { inicio: "2026-11-01" },
      { inicio: "2026-02-30", fim: "2026-03-01" },
      { inicio: "2026-11-30", fim: "2026-11-29" },
    ];

    for (const periodo of periodosInvalidos) {
      await expect(
        estatisticasService.gerarRelatorio({
          usuario: fixtures.usuarios[1],
          ...periodo,
        }),
      ).rejects.toMatchObject({ statusCode: 400 });
    }

    expect(usuarioRepository.listar).not.toHaveBeenCalled();
    expect(ocorrenciaRepository.listar).not.toHaveBeenCalled();
    expect(areaRepository.listar).not.toHaveBeenCalled();
    expect(eventoRepository.listar).not.toHaveBeenCalled();
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });

  it("TD15-R3: falha no servidor -> 500 sem expor erro do sistema", async () => {
    usuarioRepository.listar.mockRejectedValue(new Error("ENOENT"));

    const error = await estatisticasService
      .gerarRelatorio({
        usuario: fixtures.usuarios[1],
        inicio: "2026-11-01",
        fim: "2026-11-29",
      })
      .catch((rejectedError) => rejectedError);

    expect(usuarioRepository.listar).toHaveBeenCalledTimes(1);
    expect(error).toMatchObject({ statusCode: 500 });
    expect(error.message).not.toContain("ENOENT");
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });
});
