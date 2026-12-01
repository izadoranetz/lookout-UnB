
const express = require('express');
const request = require('supertest');

const {
  criarRouterConfiguracoes,
} = require('../routesConfiguracoes');

const {
  criarServicoConfiguracoes,
} = require('../configuracoesAdmin');

function ambiente({ falhaGravacao = false } = {}) {
  let estado = {
    tipos: [
      {
        id: 't1',
        nome: 'Infraestrutura',
        ativo: true,
      },
      {
        id: 't2',
        nome: 'Incêndio',
        ativo: true,
      },
      {
        id: 't3',
        nome: 'Alagamento',
        ativo: false,
      },
    ],

    areas: [
      {
        id: 'a1',
        nome: 'UnB - Darcy Ribeiro',
        latitude: -15.763,
        longitude: -47.870,
        raioMetros: 1500,
        ativo: true,
      },
    ],
  };

  let sequencia = 0;

  const repositorio = {
    ler: async () => structuredClone(estado),

    atualizar: async transformar => {
      const copia = structuredClone(estado);

      const resultado = transformar(copia);

      if (falhaGravacao) {
        throw new Error('Falha de gravação');
      }

      estado = copia;

      return resultado;
    },
  };

  const servico = criarServicoConfiguracoes({
    repositorio,
    gerarId: () => `novo-${++sequencia}`,
  });

  const app = express();

  app.use(express.json());

  // Autenticação simulada exclusivamente para testes.
  app.use((req, _res, next) => {
    const token = req.headers.authorization;

    if (token === 'Bearer admin-teste') {
      req.user = {
        id: 'admin',
        perfil: 'administrador',
      };
    }

    if (token === 'Bearer usuario-teste') {
      req.user = {
        id: 'usuario',
        perfil: 'usuario',
      };
    }

    next();
  });

  app.use(
    '/admin',
    criarRouterConfiguracoes(servico)
  );

  return {
    app,
    repositorio,
    servico,
  };
}

function novaArea(alteracoes = {}) {
  return {
    nome: 'Nova área',
    latitude: -15.800,
    longitude: -47.850,
    raioMetros: 1000,
    ...alteracoes,
  };
}

function requisicaoAdmin(app, metodo, rota, dados) {
  const requisicao = request(app)[metodo](rota)
    .set('Authorization', 'Bearer admin-teste');

  if (dados !== undefined) {
    requisicao.send(dados);
  }

  return requisicao;
}

// UC11 - Endpoints de tipos de ocorrência

describe('US13: endpoints de tipos', () => {
  test('GET /admin/tipos lista ativos e inativos', async () => {
    const { app } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'get',
      '/admin/tipos'
    ).expect(200);

    expect(resposta.body).toHaveLength(3);

    expect(
      resposta.body.map(tipo => tipo.id)
    ).toEqual(['t1', 't2', 't3']);
  });

  test('POST /admin/tipos cadastra um tipo', async () => {
    const { app, repositorio } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'post',
      '/admin/tipos',
      { nome: 'Segurança' }
    ).expect(201);

    expect(resposta.body).toEqual({
      id: 'novo-1',
      nome: 'Segurança',
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.tipos).toContainEqual(
      resposta.body
    );
  });

  test('PATCH /admin/tipos/:id edita um tipo', async () => {
    const { app, repositorio } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'patch',
      '/admin/tipos/t1',
      { nome: 'Problemas estruturais' }
    ).expect(200);

    expect(resposta.body).toEqual({
      id: 't1',
      nome: 'Problemas estruturais',
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.tipos[0]).toEqual(
      resposta.body
    );
  });

  test('DELETE /admin/tipos/:id desativa sem excluir', async () => {
    const {
      app,
      repositorio,
      servico,
    } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'delete',
      '/admin/tipos/t1'
    ).expect(200);

    expect(resposta.body.id).toBe('t1');
    expect(resposta.body.ativo).toBe(false);

    const estado = await repositorio.ler();

    expect(estado.tipos).toHaveLength(3);

    const ativos = await servico.listarTiposAtivos();

    expect(
      ativos.map(tipo => tipo.id)
    ).toEqual(['t2']);
  });
});

// UC11 - Endpoints de áreas permitidas

describe('US13: endpoints de áreas', () => {
  test('GET /admin/areas lista as áreas', async () => {
    const { app } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'get',
      '/admin/areas'
    ).expect(200);

    expect(resposta.body).toHaveLength(1);
    expect(resposta.body[0].id).toBe('a1');
  });

  test('POST /admin/areas cadastra uma área', async () => {
    const { app, repositorio } = ambiente();

    const dados = novaArea();

    const resposta = await requisicaoAdmin(
      app,
      'post',
      '/admin/areas',
      dados
    ).expect(201);

    expect(resposta.body).toEqual({
      id: 'novo-1',
      ...dados,
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.areas).toContainEqual(
      resposta.body
    );
  });

  test('PATCH /admin/areas/:id edita uma área', async () => {
    const { app, repositorio } = ambiente();

    const dados = novaArea({
      nome: 'Campus Darcy Ribeiro',
      raioMetros: 2000,
    });

    const resposta = await requisicaoAdmin(
      app,
      'patch',
      '/admin/areas/a1',
      dados
    ).expect(200);

    expect(resposta.body).toEqual({
      id: 'a1',
      ...dados,
      ativo: true,
    });

    const estado = await repositorio.ler();

    expect(estado.areas[0]).toEqual(
      resposta.body
    );
  });

  test('DELETE /admin/areas/:id remove logicamente', async () => {
    const {
      app,
      repositorio,
      servico,
    } = ambiente();

    const resposta = await requisicaoAdmin(
      app,
      'delete',
      '/admin/areas/a1'
    ).expect(200);

    expect(resposta.body.id).toBe('a1');
    expect(resposta.body.ativo).toBe(false);

    const estado = await repositorio.ler();

    expect(estado.areas).toHaveLength(1);

    await expect(
      servico.validarLocalizacao(
        -15.763,
        -47.870
      )
    ).rejects.toMatchObject({
      statusCode: 400,
    });
  });
});

// TD14 - Autorização

describe('TD14: autorização dos endpoints', () => {
  const rotas = [
    ['get', '/admin/tipos'],
    ['post', '/admin/tipos'],
    ['patch', '/admin/tipos/t1'],
    ['delete', '/admin/tipos/t1'],
    ['get', '/admin/areas'],
    ['post', '/admin/areas'],
    ['patch', '/admin/areas/a1'],
    ['delete', '/admin/areas/a1'],
  ];

  test('retorna 401 em todas as rotas sem autenticação', async () => {
    const { app } = ambiente();

    for (const [metodo, rota] of rotas) {
      await request(app)[metodo](rota)
        .expect(401)
        .expect({
          erro: 'Não autenticado',
        });
    }
  });

  test('retorna 403 em todas as rotas para usuário comum', async () => {
    const { app } = ambiente();

    for (const [metodo, rota] of rotas) {
      await request(app)[metodo](rota)
        .set(
          'Authorization',
          'Bearer usuario-teste'
        )
        .expect(403)
        .expect({
          erro: 'Acesso negado',
        });
    }
  });
});

// TD14 - Validação de dados

describe('TD14: tratamento de dados inválidos', () => {
  test('retorna 400 para nome de tipo vazio', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'post',
      '/admin/tipos',
      { nome: '   ' }
    )
      .expect(400)
      .expect({
        erro: 'Nome inválido',
      });
  });

  test('retorna 409 para tipo duplicado', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'post',
      '/admin/tipos',
      { nome: 'Infraestrutura' }
    )
      .expect(409)
      .expect({
        erro: 'Nome já cadastrado',
      });
  });

  test('retorna 404 para tipo inexistente', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'patch',
      '/admin/tipos/inexistente',
      { nome: 'Teste' }
    )
      .expect(404)
      .expect({
        erro: 'Registro não encontrado',
      });
  });

  test('retorna 400 para coordenadas inválidas', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'post',
      '/admin/areas',
      novaArea({ latitude: 91 })
    )
      .expect(400)
      .expect({
        erro: 'Latitude inválida',
      });
  });

  test('retorna 409 para área duplicada', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'post',
      '/admin/areas',
      novaArea({
        nome: 'UnB - Darcy Ribeiro',
      })
    )
      .expect(409)
      .expect({
        erro: 'Nome já cadastrado',
      });
  });

  test('retorna 404 para área inexistente', async () => {
    const { app } = ambiente();

    await requisicaoAdmin(
      app,
      'delete',
      '/admin/areas/inexistente'
    )
      .expect(404)
      .expect({
        erro: 'Registro não encontrado',
      });
  });
});

// TD14 - Falha de persistência

describe('TD14: falha interna do servidor', () => {
  test('retorna 500 sem gravar a alteração', async () => {
    const { app, repositorio } = ambiente({
      falhaGravacao: true,
    });

    const original = await repositorio.ler();

    await requisicaoAdmin(
      app,
      'post',
      '/admin/tipos',
      { nome: 'Novo tipo' }
    )
      .expect(500)
      .expect({
        erro: 'Erro interno do servidor',
      });

    const atual = await repositorio.ler();

    expect(atual).toEqual(original);
  });
});
