const fs = require('node:fs/promises');
const path = require('node:path');
const { randomUUID } = require('node:crypto');

// Controla as operações simultâneas por arquivo.
const filas = new Map();

function criarRepositorioConfiguracoes(
  caminhoArquivo,
  { lerInicial = () => ({ tipos: [], areas: [] }) } = {}
) {
  const arquivo = path.resolve(caminhoArquivo);

  async function ler() {
    let conteudo;

    try {
      conteudo = await fs.readFile(arquivo, 'utf8');
    } catch (erro) {
      if (erro.code !== 'ENOENT') {
        throw erro;
      }

      conteudo = JSON.stringify(await lerInicial());
    }

    const estado = JSON.parse(conteudo);

    if (
      !estado ||
      !Array.isArray(estado.tipos) ||
      !Array.isArray(estado.areas)
    ) {
      throw new Error(
        'Estrutura de configurações inválida'
      );
    }

    return estado;
  }

  async function gravar(estado) {
    await fs.mkdir(path.dirname(arquivo), {
      recursive: true,
    });

    const temporario = `${arquivo}.${randomUUID()}.tmp`;

    try {
      await fs.writeFile(
        temporario,
        JSON.stringify(estado, null, 2) + '\n',
        'utf8'
      );

      await fs.rename(temporario, arquivo);
    } finally {
      await fs.rm(temporario, {
        force: true,
      });
    }
  }

  async function atualizar(transformar) {
    const anterior =
      filas.get(arquivo) || Promise.resolve();

    const operacao = anterior.then(async () => {
      const estado = await ler();

      const resultado = await transformar(estado);

      if (
        !Array.isArray(estado.tipos) ||
        !Array.isArray(estado.areas)
      ) {
        throw new Error(
          'Estrutura de configurações inválida'
        );
      }

      await gravar(estado);

      return resultado;
    });

    // Uma falha não deve bloquear as próximas operações.
    const fila = operacao.catch(() => {});

    filas.set(arquivo, fila);

    try {
      return await operacao;
    } finally {
      if (filas.get(arquivo) === fila) {
        filas.delete(arquivo);
      }
    }
  }

  return {
    ler,
    atualizar,
  };
}

module.exports = { criarRepositorioConfiguracoes };
