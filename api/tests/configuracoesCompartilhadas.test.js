const fs = require("node:fs");
const os = require("node:os");
const path = require("node:path");

const {
  criarModuloConfiguracoes,
} = require("../src/modules/admin/configuracoesModule");
const areasRepository = require("../src/repositories/areas.repository");
const tiposRepository = require("../src/repositories/tipos.repository");
const ocorrenciasRepository = require("../src/repositories/ocorrencias.repository");
const eventosRepository = require("../src/repositories/eventos.repository");
const usuariosRepository = require("../src/repositories/usuarios.repository");
const estatisticasService = require("../src/services/estatisticas.service");

describe("integração das configurações com estatísticas", () => {
  let diretorio;
  let dataDirAnterior;

  const areaLegada = {
    id: "darcy-ribeiro",
    nome: "Campus Darcy Ribeiro",
    centro: { latitude: -15.76, longitude: -47.87 },
    raioM: 2500,
  };

  const administrador = {
    id: "admin-teste",
    perfil: "administrador",
  };

  beforeEach(() => {
    dataDirAnterior = process.env.DATA_DIR;
    diretorio = fs.mkdtempSync(
      path.join(os.tmpdir(), "lookout-config-compartilhada-")
    );
    process.env.DATA_DIR = diretorio;

    fs.writeFileSync(
      path.join(diretorio, "tipos.json"),
      JSON.stringify(["Iluminação", "Limpeza"]),
      "utf8"
    );

    fs.writeFileSync(
      path.join(diretorio, "areas.json"),
      JSON.stringify([areaLegada]),
      "utf8"
    );
  });

  afterEach(() => {
    jest.restoreAllMocks();

    if (dataDirAnterior === undefined) {
      delete process.env.DATA_DIR;
    } else {
      process.env.DATA_DIR = dataDirAnterior;
    }

    fs.rmSync(diretorio, { recursive: true, force: true });
  });

  it("reaproveita tipos e áreas legados com identificadores estáveis", async () => {
    const primeiro = await criarModuloConfiguracoes().repositorio.ler();
    const segundo = await criarModuloConfiguracoes().repositorio.ler();

    expect(primeiro).toEqual(segundo);
    expect(primeiro.tipos).toEqual([
      { id: expect.any(String), nome: "Iluminação", ativo: true },
      { id: expect.any(String), nome: "Limpeza", ativo: true },
    ]);
    expect(primeiro.areas).toEqual([
      {
        id: "darcy-ribeiro",
        nome: "Campus Darcy Ribeiro",
        latitude: -15.76,
        longitude: -47.87,
        raioMetros: 2500,
        ativo: true,
      },
    ]);

    expect(await areasRepository.listar()).toEqual([areaLegada]);
    expect(await tiposRepository.listar()).toEqual(["Iluminação", "Limpeza"]);
  });

  it("reflete os cadastros administrativos nos repositórios de estatísticas", async () => {
    const { servico, repositorio } = criarModuloConfiguracoes();
    const novoTipo = await servico.criarTipo(administrador, {
      nome: "Acessibilidade",
    });
    const novaArea = await servico.criarArea(administrador, {
      nome: "Área de teste",
      latitude: -15.9,
      longitude: -48.0,
      raioMetros: 1000,
    });

    expect(await tiposRepository.listar()).toEqual([
      "Iluminação",
      "Limpeza",
      "Acessibilidade",
    ]);

    expect(await areasRepository.listar()).toContainEqual({
      id: novaArea.id,
      nome: "Área de teste",
      centro: { latitude: -15.9, longitude: -48.0 },
      raioM: 1000,
    });

    await servico.desativarTipo(administrador, novoTipo.id);
    expect(await servico.listarTiposAtivos()).not.toContainEqual(
      expect.objectContaining({ id: novoTipo.id })
    );
    expect(await tiposRepository.listar()).toContain("Acessibilidade");

    const estadoPersistido = JSON.parse(
      fs.readFileSync(path.join(diretorio, "configuracoes.json"), "utf8")
    );

    expect(await repositorio.ler()).toEqual(estadoPersistido);
    expect(estadoPersistido.areas[0].id).toBe("darcy-ribeiro");
  });

  it("não restaura dados legados quando a configuração central existe", async () => {
    fs.writeFileSync(
      path.join(diretorio, "configuracoes.json"),
      JSON.stringify({ tipos: [], areas: [] }),
      "utf8"
    );

    expect(await criarModuloConfiguracoes().repositorio.ler()).toEqual({
      tipos: [],
      areas: [],
    });
    expect(await tiposRepository.listar()).toEqual([]);
    expect(await areasRepository.listar()).toEqual([]);
  });

  it("mantém o status administrativo intermediário nas estatísticas e no relatório", async () => {
    const ocorrencia = {
      id: "ocorrencia-teste",
      tipo: "Iluminação",
      latitude: -15.76,
      longitude: -47.87,
      status: "em_andamento",
      criadaEm: new Date().toISOString(),
    };

    jest.spyOn(ocorrenciasRepository, "listar").mockResolvedValue([
      ocorrencia,
      { ...ocorrencia, id: "excluida", deleted: true },
    ]);
    jest.spyOn(eventosRepository, "criar").mockResolvedValue(undefined);
    jest.spyOn(eventosRepository, "listar").mockResolvedValue([]);
    jest.spyOn(usuariosRepository, "listar").mockResolvedValue([]);

    const estatisticas = await estatisticasService.consultar({
      usuario: administrador,
      regiaoId: "darcy-ribeiro",
      periodo: "mes",
    });

    expect(estatisticas.vazio).toBe(false);
    expect(estatisticas.porRegiao).toContainEqual(
      expect.objectContaining({ regiaoId: "darcy-ribeiro", total: 1 })
    );

    const relatorio = await estatisticasService.gerarRelatorio({
      usuario: administrador,
    });

    expect(relatorio.ocorrencias.total).toBe(1);
    expect(relatorio.ocorrencias.porStatus).toContainEqual({
      status: "em andamento",
      total: 1,
    });
  });
});
