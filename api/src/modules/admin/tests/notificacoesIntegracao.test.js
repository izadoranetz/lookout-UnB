
const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");
const express = require("express");
const request = require("supertest");

const {
  criarRepositorioOcorrencias,
} = require("../../../repositories/ocorrencias.repository");

const {
  criarServicoOcorrencias,
} = require("../../../services/ocorrencias.service");

const {
  createOccurrenceLookup,
} = require("../../notifications/occurrenceLookup");

const {
  createNotificationsModule,
} = require("../../notifications/createModule");

const {
  criarModuloAdmin,
} = require("../adminModule");

const administrador = {
  id: "admin-1",
  perfil: "administrador",
  areasIds: ["area-1"],
};

const ocorrencia = {
  id: "oc-1",
  tipo: "Infraestrutura",
  descricao: "Buraco na calçada",
  latitude: -15.763,
  longitude: -47.870,
  status: "aberta",
  areaId: "area-1",
  criadaEm: "2026-11-30T12:00:00.000Z",
};

let diretorio;
let repositorio;
let getOccurrence;
let notificacoes;
let estado;
let app;

beforeEach(async () => {
  diretorio = await fs.mkdtemp(
    path.join(os.tmpdir(), "lookout-integracao-")
  );

  repositorio = criarRepositorioOcorrencias(
    path.join(diretorio, "ocorrencias.json")
  );

  await repositorio.criar(ocorrencia);

  estado = {
    follows: [],
    preferences: [],
    notifications: [],
    deviceTokens: [],
  };

  const store = {
    read: () => structuredClone(estado),

    write: dados => {
      estado = structuredClone(dados);
    },
  };

  getOccurrence =
    createOccurrenceLookup(repositorio);

  notificacoes =
    createNotificationsModule({
      store,
      getOccurrence,
      sendPush: jest.fn(async () => {}),
    });

  const admin = criarModuloAdmin({
    repositorioOcorrencias: repositorio,

    notificar:
      notificacoes.notifyStatusChange,

    caminhoArquivo: path.join(
      diretorio,
      "configuracoes.json"
    ),

    // Autenticação exclusiva dos testes.
    autenticar: (req, _res, next) => {
      req.user = administrador;
      next();
    },
  });

  app = express();

  app.use(express.json());
  app.use("/admin", admin.router);
});

afterEach(async () => {
  await fs.rm(diretorio, {
    recursive: true,
    force: true,
  });
});

describe("Integração de ocorrências e notificações", () => {
  test("consulta a ocorrência na base compartilhada", async () => {
    expect(
      await getOccurrence("oc-1")
    ).toMatchObject({
      id: "oc-1",
      type: "Infraestrutura",
      status: "aberta",
      lat: -15.763,
      lng: -47.870,
    });
  });

  test("retorna null para ocorrência inexistente", async () => {
    expect(
      await getOccurrence("inexistente")
    ).toBeNull();
  });

  test("impede acompanhamento de ocorrência excluída", async () => {
    await repositorio.atualizar(
      "oc-1",
      registro => ({
        alterada: true,
        ocorrencia: {
          ...registro,
          excluida: true,
        },
      })
    );

    await expect(
      notificacoes.followService.follow(
        "usuario-1",
        "oc-1"
      )
    ).rejects.toMatchObject({
      statusCode: 404,
    });
  });

  test("notifica seguidores após alteração persistida de status", async () => {
    await notificacoes.followService.follow(
      "usuario-1",
      "oc-1"
    );

    await request(app)
      .patch("/admin/ocorrencias/oc-1/status")
      .send({
        status: "resolvido",
      })
      .expect(200);

    const atualizada =
      await getOccurrence("oc-1");

    expect(atualizada.status)
      .toBe("resolvido");

    const mensagens =
      await notificacoes.notificationService
        .listForUser("usuario-1");

    expect(mensagens).toHaveLength(1);

    expect(mensagens[0]).toMatchObject({
      occurrenceId: "oc-1",
      kind: "status",
      title: "Ocorrência atualizada",
    });

    expect(mensagens[0].body)
      .toContain("resolvida");

    expect(
      await notificacoes.notificationService
        .listForUser("usuario-2")
    ).toEqual([]);
  });

  test("não duplica notificações quando o status permanece igual", async () => {
    await notificacoes.followService.follow(
      "usuario-1",
      "oc-1"
    );

    for (let i = 0; i < 2; i++) {
      await request(app)
        .patch("/admin/ocorrencias/oc-1/status")
        .send({
          status: "resolvido",
        })
        .expect(200);
    }

    const mensagens =
      await notificacoes.notificationService
        .listForUser("usuario-1");

    expect(mensagens).toHaveLength(1);
  });

  test("notifica usuários interessados após novo cadastro autenticado", async () => {
    estado.preferences = [
      {
        userId: "autor-1",
        types: ["Infraestrutura"],
        center: {
          lat: -15.763,
          lng: -47.870,
        },
        radiusKm: 1,
      },
      {
        userId: "interessado-1",
        types: ["Infraestrutura"],
        center: {
          lat: -15.763,
          lng: -47.870,
        },
        radiusKm: 1,
      },
    ];

    const servico = criarServicoOcorrencias({
      repositorio,

      usuarioRepository: {
        obterPorNomeUsuario: jest.fn(
          async () => ({
            nomeUsuario: "autor",
          })
        ),
      },

      configuracoes: {
        listarTiposAtivos: async () => [
          {
            id: "tipo-1",
            nome: "Infraestrutura",
            ativo: true,
          },
        ],

        validarLocalizacao: async () => ({
          id: "area-1",
        }),
      },

      notificarNovaOcorrencia:
        notificacoes.notifyNewOccurrence,

      gerarId: () => "oc-2",
    });

    await servico.criar(
      {
        tipo: "Infraestrutura",
        descricao: "Calçada danificada",
        latitude: -15.763,
        longitude: -47.870,
      },
      "autor",
      "autor-1"
    );

    expect(
      await notificacoes.notificationService
        .listForUser("interessado-1")
    ).toHaveLength(1);

    expect(
      await notificacoes.notificationService
        .listForUser("autor-1")
    ).toEqual([]);

    expect(
      await getOccurrence("oc-2")
    ).toMatchObject({
      userId: "autor-1",
      status: "aberta",
    });
  });
});
