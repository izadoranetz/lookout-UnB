
const fs = require("node:fs/promises");
const path = require("node:path");

const {
  randomUUID,
} = require("node:crypto");

const { arquivoDados } = require("../lib/dados");

// Fila compartilhada de operações por arquivo.
const filas = new Map();

function executarNaFila(
  arquivo,
  operacao
) {
  const anterior =
    filas.get(arquivo) ||
    Promise.resolve();

  const tarefa =
    anterior.then(operacao);

  const fila = tarefa.then(
    () => {},
    () => {}
  );

  filas.set(
    arquivo,
    fila
  );

  return tarefa.finally(() => {
    if (
      filas.get(arquivo) === fila
    ) {
      filas.delete(arquivo);
    }
  });
}

function criarRepositorioOcorrencias(
  caminhoArquivo = arquivoDados("ocorrencias.json")
) {
  const arquivo =
    path.resolve(caminhoArquivo);

  async function lerArquivos() {
    let conteudo;

    try {
      conteudo = await fs.readFile(
        arquivo,
        "utf8"
      );
    } catch (erro) {
      if (erro.code === "ENOENT") {
        return [];
      }

      throw erro;
    }

    const ocorrencias =
      JSON.parse(conteudo);

    if (!Array.isArray(ocorrencias)) {
      throw new Error(
        "Base de ocorrências inválida"
      );
    }

    return ocorrencias;
  }

  async function gravar(ocorrencias) {
    await fs.mkdir(
      path.dirname(arquivo),
      { recursive: true }
    );

    const temporario =
      `${arquivo}.${randomUUID()}.tmp`;

    try {
      await fs.writeFile(
        temporario,
        JSON.stringify(
          ocorrencias,
          null,
          2
        ),
        "utf8"
      );

      await fs.rename(
        temporario,
        arquivo
      );
    } finally {
      await fs.rm(temporario, {
        force: true,
      });
    }
  }

  async function criar(ocorrencia) {
    return executarNaFila(
      arquivo,
      async () => {
        const ocorrencias =
          await lerArquivos();

        ocorrencias.push(
          ocorrencia
        );

        await gravar(
          ocorrencias
        );

        return ocorrencia;
      }
    );
  }

  async function listar() {
    const ocorrencias =
      await lerArquivos();

    return ocorrencias.sort(
      (a, b) =>
        b.criadaEm.localeCompare(
          a.criadaEm
        )
    );
  }

  async function atualizar(
    id,
    transformar
  ) {
    return executarNaFila(
      arquivo,
      async () => {
        const ocorrencias =
          await lerArquivos();

        const indice =
          ocorrencias.findIndex(
            item =>
              item.id === id
          );

        const ocorrenciaAtual =
          indice === -1
            ? null
            : ocorrencias[indice];

        const resultado =
          await transformar(
            ocorrenciaAtual
          );

        if (
          !resultado ||
          typeof resultado.alterada !==
            "boolean"
        ) {
          throw new TypeError(
            "Resultado da atualização inválido"
          );
        }

        if (!resultado.alterada) {
          return resultado;
        }

        if (
          indice === -1 ||
          !resultado.ocorrencia ||
          resultado.ocorrencia.id !== id
        ) {
          throw new Error(
            "Atualização de ocorrência inválida"
          );
        }

        ocorrencias[indice] =
          resultado.ocorrencia;

        await gravar(
          ocorrencias
        );

        return resultado;
      }
    );
  }

  return {
    criar,
    listar,
    atualizar,
  };
}

module.exports = {
  criar: (...args) => criarRepositorioOcorrencias().criar(...args),
  listar: (...args) => criarRepositorioOcorrencias().listar(...args),
  atualizar: (...args) => criarRepositorioOcorrencias().atualizar(...args),
  criarRepositorioOcorrencias,
};
