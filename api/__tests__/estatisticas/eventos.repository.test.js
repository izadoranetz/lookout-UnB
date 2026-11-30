const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const eventosRepository = require("../../src/repositories/eventos.repository");
const { eventos } = require("../../test-support/fixtures");

describe("eventos.repository", () => {
  let dataDir;
  let dataDirOriginal;

  beforeEach(async () => {
    dataDirOriginal = process.env.DATA_DIR;
    dataDir = await fs.mkdtemp(path.join(os.tmpdir(), "lookout-eventos-"));
    process.env.DATA_DIR = dataDir;
    await fs.writeFile(path.join(dataDir, "eventos.json"), "[]", "utf8");
  });

  afterEach(async () => {
    if (dataDirOriginal === undefined) {
      delete process.env.DATA_DIR;
    } else {
      process.env.DATA_DIR = dataDirOriginal;
    }

    await fs.rm(dataDir, { recursive: true, force: true });
  });

  it("cria e lista eventos no diretório DATA_DIR", async () => {
    const evento = eventos[0];

    await expect(eventosRepository.criar(evento)).resolves.toEqual(evento);
    await expect(eventosRepository.listar()).resolves.toEqual([evento]);

    const conteudo = await fs.readFile(
      path.join(dataDir, "eventos.json"),
      "utf8",
    );
    expect(JSON.parse(conteudo)).toEqual([evento]);
  });
});
