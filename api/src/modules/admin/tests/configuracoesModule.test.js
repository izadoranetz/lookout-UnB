
const express = require('express');
const request = require('supertest');
const fs = require('node:fs/promises');
const path = require('node:path');
const os = require('node:os');

const {
  criarModuloConfiguracoes,
} = require('../configuracoesModule');

let pasta;
let arquivo;

beforeEach(async () => {
  pasta = await fs.mkdtemp(
    path.join(os.tmpdir(), 'lookout-config-')
  );

  arquivo = path.join(
    pasta,
    'configuracoes.json'
  );
});

afterEach(async () => {
  await fs.rm(pasta, {
    recursive: true,
    force: true,
  });
});

function ambiente() {
  const modulo = criarModuloConfiguracoes({
    caminhoArquivo: arquivo,
  });

  const app = express();

  app.use(express.json());

  // Autenticação simulada apenas para testes.
  app.use((req, _res, next) => {
    if (
      req.headers.authorization ===
      'Bearer admin-teste'
    ) {
      req.user = {
        id: 'admin',
        perfil: 'administrador',
      };
    }

    next();
  });

  app.use('/admin', modulo.router);

  return {
    app,
    modulo,
  };
}

describe('US13: integração com persistência JSON', () => {
  test('cadastra tipo via HTTP e persiste em disco', async () => {
    const { app } = ambiente();

    const resposta = await request(app)
      .post('/admin/tipos')
      .set('Authorization', 'Bearer admin-teste')
      .send({
        nome: 'Infraestrutura',
      })
      .expect(201);

    const estado = JSON.parse(
      await fs.readFile(arquivo, 'utf8')
    );

    expect(estado.tipos).toContainEqual(
      resposta.body
    );
  });

  test('preserva tipos após recriar o módulo', async () => {
    const primeiro = ambiente();

    await request(primeiro.app)
      .post('/admin/tipos')
      .set('Authorization', 'Bearer admin-teste')
      .send({
        nome: 'Incêndio',
      })
      .expect(201);

    const segundo = ambiente();

    const resposta = await request(segundo.app)
      .get('/admin/tipos')
      .set('Authorization', 'Bearer admin-teste')
      .expect(200);

    expect(resposta.body).toHaveLength(1);
    expect(resposta.body[0].nome).toBe('Incêndio');
  });

  test('configuração de área afeta a validação geográfica', async () => {
    const { app, modulo } = ambiente();

    const resposta = await request(app)
      .post('/admin/areas')
      .set('Authorization', 'Bearer admin-teste')
      .send({
        nome: 'UnB - Darcy Ribeiro',
        latitude: -15.763,
        longitude: -47.870,
        raioMetros: 1500,
      })
      .expect(201);

    const area =
      await modulo.servico.validarLocalizacao(
        -15.763,
        -47.870
      );

    expect(area.id).toBe(resposta.body.id);

    await request(app)
      .delete(`/admin/areas/${area.id}`)
      .set('Authorization', 'Bearer admin-teste')
      .expect(200);

    await expect(
      modulo.servico.validarLocalizacao(
        -15.763,
        -47.870
      )
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });

  test('requisição não autenticada não grava dados', async () => {
    const { app } = ambiente();

    await request(app)
      .post('/admin/tipos')
      .send({
        nome: 'Tipo não autorizado',
      })
      .expect(401);

    await expect(
      fs.access(arquivo)
    ).rejects.toMatchObject({
      code: 'ENOENT',
    });
  });
});
