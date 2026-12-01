
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const {
  criarRepositorioOcorrencias,
} = require("../../../repositories/ocorrencias.repository");

let diretorio;
let arquivo;
let repositorio;

const ocorrencia = {
  id: "oc-1",
  tipo: "Infraestrutura",
  descricao: "Buraco na calçada",
  status: "aberta",
  areaId: "area-1",
  criadaEm: "2026-11-30T10:00:00.000Z",
};

const novaOcorrencia = {
  ...ocorrencia,
  id: "oc-2",
  descricao: "Problema de iluminação",
  criadaEm: "2026-11-30T11:00:00.000Z",
};

beforeEach(async () => {
  diretorio = await fs.mkdtemp(
    path.join(os.tmpdir(), "lookout-ocorrencias-")
  );

  arquivo = path.join(
    diretorio,
    "ocorrencias.json"
  );

  await fs.writeFile(
    arquivo,
    JSON.stringify([ocorrencia]),
    "utf8"
  );

  repositorio =
    criarRepositorioOcorrencias(arquivo);
});

afterEach(async () => {
  await fs.rm(diretorio, {
    recursive: true,
    force: true,
  });
});

describe("Repositório compartilhado de ocorrências", () => {
  test("preserva o cadastro e a listagem de ocorrências", async () => {
    await repositorio.criar(
      novaOcorrencia
    );

    expect(
      await repositorio.listar()
    ).toEqual([
      novaOcorrencia,
      ocorrencia,
    ]);
  });

  test("persiste a alteração de status", async () => {
    const resultado =
      await repositorio.atualizar(
        "oc-1",
        registro => ({
          alterada: true,

          ocorrencia: {
            ...registro,
            status: "resolvido",
          },
        })
      );

    expect(resultado.alterada)
      .toBe(true);

    const persistidas = JSON.parse(
      await fs.readFile(
        arquivo,
        "utf8"
      )
    );

    expect(persistidas[0].status)
      .toBe("resolvido");
  });

  test("não regrava o arquivo quando não há alteração", async () => {
    const antes = await fs.readFile(
      arquivo,
      "utf8"
    );

    const resultado =
      await repositorio.atualizar(
        "oc-1",
        registro => ({
          alterada: false,
          ocorrencia: registro,
        })
      );

    const depois = await fs.readFile(
      arquivo,
      "utf8"
    );

    expect(resultado.alterada)
      .toBe(false);

    expect(depois).toBe(antes);
  });

  test("informa a ausência de uma ocorrência", async () => {
    const transformar = jest.fn(
      registro => {
        expect(registro).toBeNull();

        throw new Error(
          "Ocorrência não encontrada"
        );
      }
    );

    await expect(
      repositorio.atualizar(
        "inexistente",
        transformar
      )
    ).rejects.toThrow(
      "Ocorrência não encontrada"
    );

    expect(transformar)
      .toHaveBeenCalledTimes(1);

    expect(
      await repositorio.listar()
    ).toEqual([ocorrencia]);
  });

  test("preserva inclusões e atualizações concorrentes", async () => {
    const outroRepositorio =
      criarRepositorioOcorrencias(
        arquivo
      );

    await Promise.all([
      repositorio.criar(
        novaOcorrencia
      ),

      outroRepositorio.atualizar(
        "oc-1",
        registro => ({
          alterada: true,

          ocorrencia: {
            ...registro,
            status: "em_andamento",
          },
        })
      ),
    ]);

    expect(
      await repositorio.listar()
    ).toEqual([
      novaOcorrencia,

      {
        ...ocorrencia,
        status: "em_andamento",
      },
    ]);
  });

  test("permite novas operações após uma atualização recusada", async () => {
    await expect(
      repositorio.atualizar(
        "oc-1",
        () => {
          throw new Error(
            "Operação recusada"
          );
        }
      )
    ).rejects.toThrow(
      "Operação recusada"
    );

    await repositorio.criar(
      novaOcorrencia
    );

    expect(
      await repositorio.listar()
    ).toHaveLength(2);
  });
});
