jest.mock("../../src/repositories/usuarios.repository");
jest.mock("../../src/repositories/ocorrencias.repository");
jest.mock("../../src/repositories/areas.repository");
jest.mock("../../src/repositories/eventos.repository");
jest.mock("../../src/repositories/tipos.repository");

const usuarioRepository = require("../../src/repositories/usuarios.repository");
const ocorrenciaRepository = require("../../src/repositories/ocorrencias.repository");
const areaRepository = require("../../src/repositories/areas.repository");
const eventoRepository = require("../../src/repositories/eventos.repository");
const tiposRepository = require("../../src/repositories/tipos.repository");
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

  it("TD15-R4: sem registros no período -> informa relatório vazio", async () => {
    usuarioRepository.listar.mockResolvedValue(fixtures.usuarios);
    ocorrenciaRepository.listar.mockResolvedValue(fixtures.ocorrencias);
    areaRepository.listar.mockResolvedValue(fixtures.areas);
    eventoRepository.listar.mockResolvedValue(fixtures.eventos);
    tiposRepository.listar.mockResolvedValue([
      "Iluminação",
      "Infraestrutura",
      "Segurança",
      "Limpeza",
      "Outro",
    ]);

    await expect(
      estatisticasService.gerarRelatorio({
        usuario: fixtures.usuarios[1],
        inicio: "2026-01-01",
        fim: "2026-01-31",
      }),
    ).resolves.toEqual({
      vazio: true,
      mensagem: "Não há registros no período.",
    });

    expect(usuarioRepository.listar).toHaveBeenCalledTimes(1);
    expect(ocorrenciaRepository.listar).toHaveBeenCalledTimes(1);
    expect(areaRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.listar).toHaveBeenCalledTimes(1);
    expect(tiposRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });

  it("TD15-R5: com registros -> retorna relatório completo sem alterar dados", async () => {
    usuarioRepository.listar.mockResolvedValue(fixtures.usuarios);
    ocorrenciaRepository.listar.mockResolvedValue(fixtures.ocorrencias);
    areaRepository.listar.mockResolvedValue(fixtures.areas);
    eventoRepository.listar.mockResolvedValue(fixtures.eventos);
    tiposRepository.listar.mockResolvedValue([
      "Outro",
      "Limpeza",
      "Segurança",
      "Infraestrutura",
      "Iluminação",
    ]);

    await expect(
      estatisticasService.gerarRelatorio({
        usuario: fixtures.usuarios[1],
        inicio: "2026-10-30",
        fim: "2026-11-29",
      }),
    ).resolves.toEqual({
      vazio: false,
      periodo: { inicio: "2026-10-30", fim: "2026-11-29" },
      usuarios: { cadastrados: 1, ativos: 2 },
      pesquisas: 1,
      ocorrencias: {
        total: 5,
        porTipo: [
          { tipo: "Outro", total: 0 },
          { tipo: "Limpeza", total: 1 },
          { tipo: "Segurança", total: 1 },
          { tipo: "Infraestrutura", total: 2 },
          { tipo: "Iluminação", total: 1 },
        ],
        porStatus: [
          { status: "aberta", total: 3 },
          { status: "em andamento", total: 1 },
          { status: "resolvido", total: 1 },
        ],
      },
      utilizacao: { acessos: 3, pesquisas: 1 },
      porRegiao: [
        { regiaoId: "darcy-ribeiro", nome: "Campus Darcy Ribeiro", total: 2 },
        { regiaoId: "gama", nome: "Campus Gama", total: 1 },
      ],
    });

    expect(usuarioRepository.listar).toHaveBeenCalledTimes(1);
    expect(ocorrenciaRepository.listar).toHaveBeenCalledTimes(1);
    expect(areaRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.listar).toHaveBeenCalledTimes(1);
    expect(tiposRepository.listar).toHaveBeenCalledTimes(1);
    expect(eventoRepository.criar).not.toHaveBeenCalled();
  });
});
