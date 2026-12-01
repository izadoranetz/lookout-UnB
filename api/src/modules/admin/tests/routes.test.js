
const express = require('express');
const request = require('supertest');

const { criarRouterAdmin } = require('../routes');
const { criarServicoAdmin } = require('../ocorrenciasAdmin');

function ambiente() {
  const registros = [
    {
      id: '1',
      tipo: 'infraestrutura',
      status: 'aberta',
      areaId: 'a',
    },
    {
      id: '2',
      tipo: 'incendio',
      status: 'em_andamento',
      areaId: 'a',
    },
    {
      id: '3',
      tipo: 'incendio',
      status: 'resolvido',
      areaId: 'a',
    },
    {
      id: '4',
      tipo: 'incendio',
      status: 'aberta',
      areaId: 'b',
    },
    {
      id: '5',
      tipo: 'incendio',
      status: 'aberta',
      areaId: 'a',
      excluida: true,
    },
  ];

  const notificacoes = [];

  const repositorio = {
    listar: async () => structuredClone(registros),

    atualizar: async (id, transformar) => {
      const i = registros.findIndex(o => o.id === id);

      const resultado = transformar(
        i < 0 ? null : structuredClone(registros[i])
      );

      if (resultado.alterada) {
        registros[i] = resultado.ocorrencia;
      }

      return resultado;
    },
  };

  const servico = criarServicoAdmin({
    repositorio,
    notificar: async o => notificacoes.push(o),
    agora: () => new Date('2026-11-29T20:00:00Z'),
  });

  const app = express();

  app.use(express.json());

  // Autenticação simulada exclusivamente para os testes.
  app.use((req, _res, next) => {
    const token = req.headers.authorization;

    if (token === 'Bearer admin-teste') {
      req.user = {
        id: 'admin',
        perfil: 'administrador',
        areasIds: ['a'],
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

  app.use('/admin', criarRouterAdmin(servico));

  return { app, registros, notificacoes };
}

// TD08 - Dashboard administrativo

describe('GET /admin/dashboard', () => {
  test('retorna contagem e ocorrências da jurisdição', async () => {
    const { app } = ambiente();

    const resposta = await request(app)
      .get('/admin/dashboard')
      .set('Authorization', 'Bearer admin-teste')
      .expect(200);

    expect(resposta.body.contagem).toEqual({
      aberta: 1,
      em_andamento: 1,
      resolvido: 1,
    });

    expect(
      resposta.body.ocorrencias.map(o => o.id)
    ).toEqual(['1', '2', '3']);
  });

  test('filtra ocorrências pelo status solicitado', async () => {
    const { app } = ambiente();

    const resposta = await request(app)
      .get('/admin/dashboard?status=resolvido')
      .set('Authorization', 'Bearer admin-teste')
      .expect(200);

    expect(
      resposta.body.ocorrencias.map(o => o.id)
    ).toEqual(['3']);

    expect(resposta.body.contagem.aberta).toBe(1);
  });

  test('retorna 401 sem autenticação', async () => {
    const { app } = ambiente();

    await request(app)
      .get('/admin/dashboard')
      .expect(401);
  });

  test('retorna 403 para usuário comum', async () => {
    const { app } = ambiente();

    await request(app)
      .get('/admin/dashboard')
      .set('Authorization', 'Bearer usuario-teste')
      .expect(403);
  });

  test('retorna 400 para filtro inválido', async () => {
    const { app } = ambiente();

    await request(app)
      .get('/admin/dashboard?status=invalido')
      .set('Authorization', 'Bearer admin-teste')
      .expect(400);
  });
});

// TD09 - Atualização de status

describe('PATCH /admin/ocorrencias/:id/status', () => {
  test('atualiza status e notifica seguidores', async () => {
    const { app, registros, notificacoes } = ambiente();

    const resposta = await request(app)
      .patch('/admin/ocorrencias/1/status')
      .set('Authorization', 'Bearer admin-teste')
      .send({ status: 'resolvido' })
      .expect(200);

    expect(resposta.body.alterada).toBe(true);
    expect(registros[0].status).toBe('resolvido');

    expect(
      resposta.body.ocorrencia.statusAtualizadoEm
    ).toBe('2026-11-29T20:00:00.000Z');

    expect(notificacoes).toHaveLength(1);
  });

  test('retorna 409 para transição inválida', async () => {
    const { app, registros, notificacoes } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/3/status')
      .set('Authorization', 'Bearer admin-teste')
      .send({ status: 'aberta' })
      .expect(409);

    expect(registros[2].status).toBe('resolvido');
    expect(notificacoes).toHaveLength(0);
  });

  test('retorna 403 fora da jurisdição', async () => {
    const { app } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/4/status')
      .set('Authorization', 'Bearer admin-teste')
      .send({ status: 'resolvido' })
      .expect(403);
  });

  test('retorna 404 para ocorrência inexistente', async () => {
    const { app } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/99/status')
      .set('Authorization', 'Bearer admin-teste')
      .send({ status: 'resolvido' })
      .expect(404)
      .expect({ erro: 'Ocorrência não disponível' });
  });

  test('retorna 400 quando o status não é informado', async () => {
    const { app } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/1/status')
      .set('Authorization', 'Bearer admin-teste')
      .send({})
      .expect(400);
  });

  test('retorna 401 sem autenticação', async () => {
    const { app } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/1/status')
      .send({ status: 'resolvido' })
      .expect(401);
  });

  test('retorna 403 para usuário comum', async () => {
    const { app } = ambiente();

    await request(app)
      .patch('/admin/ocorrencias/1/status')
      .set('Authorization', 'Bearer usuario-teste')
      .send({ status: 'resolvido' })
      .expect(403);
  });
});
