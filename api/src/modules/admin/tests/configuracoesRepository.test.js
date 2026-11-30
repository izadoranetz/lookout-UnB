
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const {
  criarRepositorioConfiguracoes,
} = require('../configuracoesRepository');

let pasta;
let arquivo;
let repositorio;

beforeEach(async () => {
  pasta = await fs.mkdtemp(
    path.join(os.tmpdir(), 'lookout-admin-')
  );

  arquivo = path.join(
    pasta,
    'configuracoes.json'
  );

  repositorio = criarRepositorioConfiguracoes(
    arquivo
  );
});

afterEach(async () => {
  await fs.rm(pasta, {
    recursive: true,
    force: true,
  });
});

describe('US13: persistência JSON', () => {
  test('retorna configuração vazia quando o arquivo não existe', async () => {
    const estado = await repositorio.ler();

    expect(estado).toEqual({
      tipos: [],
      areas: [],
    });
  });

  test('lê configurações existentes no arquivo JSON', async () => {
    const estado = {
      tipos: [
        {
          id: 't1',
          nome: 'Infraestrutura',
          ativo: true,
        },
      ],
      areas: [],
    };

    await fs.writeFile(
      arquivo,
      JSON.stringify(estado),
      'utf8'
    );

    expect(
      await repositorio.ler()
    ).toEqual(estado);
  });

  test('grava alterações no arquivo JSON', async () => {
    const tipo = {
      id: 't1',
      nome: 'Incêndio',
      ativo: true,
    };

    const resultado = await repositorio.atualizar(
      estado => {
        estado.tipos.push(tipo);

        return tipo;
      }
    );

    expect(resultado).toEqual(tipo);

    const conteudo = JSON.parse(
      await fs.readFile(arquivo, 'utf8')
    );

    expect(conteudo.tipos).toEqual([tipo]);
  });

  test('preserva dados ao recriar o repositório', async () => {
    await repositorio.atualizar(estado => {
      estado.tipos.push({
        id: 't1',
        nome: 'Segurança',
        ativo: true,
      });
    });

    const novoRepositorio =
      criarRepositorioConfiguracoes(arquivo);

    const estado = await novoRepositorio.ler();

    expect(estado.tipos).toHaveLength(1);
    expect(estado.tipos[0].nome).toBe('Segurança');
  });

  test('preserva alterações em operações simultâneas', async () => {
    await Promise.all(
      Array.from({ length: 10 }, (_, i) =>
        repositorio.atualizar(estado => {
          estado.tipos.push({
            id: `t${i}`,
            nome: `Tipo ${i}`,
            ativo: true,
          });
        })
      )
    );

    const estado = await repositorio.ler();

    expect(estado.tipos).toHaveLength(10);
  });

  test('não grava alterações quando a operação falha', async () => {
    await repositorio.atualizar(estado => {
      estado.tipos.push({
        id: 't1',
        nome: 'Infraestrutura',
        ativo: true,
      });
    });

    const original = await repositorio.ler();

    await expect(
      repositorio.atualizar(estado => {
        estado.tipos.length = 0;

        throw new Error('Operação inválida');
      })
    ).rejects.toThrow('Operação inválida');

    expect(
      await repositorio.ler()
    ).toEqual(original);
  });

  test('não sobrescreve arquivo JSON corrompido', async () => {
    const conteudoInvalido = '{ json invalido';

    await fs.writeFile(
      arquivo,
      conteudoInvalido,
      'utf8'
    );

    await expect(
      repositorio.ler()
    ).rejects.toThrow();

    await expect(
      repositorio.atualizar(estado => {
        estado.tipos = [];
      })
    ).rejects.toThrow();

    expect(
      await fs.readFile(arquivo, 'utf8')
    ).toBe(conteudoInvalido);
  });
});
