
const express = require("express");
const request = require("supertest");

const fs = require("node:fs/promises");
const os = require("node:os");
const path = require("node:path");

const {
  criarModuloAdmin,
} = require("../adminModule");

let diretorio;
let ocorrencia;
let dependencias;

beforeEach(async () => {
  diretorio = await fs.mkdtemp(
    path.join(os.tmpdir(), "lookout-admin-")
  );

  ocorrencia = {
    id: "oc-1",
    tipo: "Infraestrutura",
    descricao: "Buraco na calçada",
    status: "aberta",
    areaId: "area-1",
  };

  dependencias = {
    caminhoArquivo: path.join(
      diretorio,
      "configuracoes.json"
    ),

    repositorioOcorrencias: {
      listar: jest.fn(async () => [
        ocorrencia,
      ]),

      atualizar: jest.fn(
        async (_id, transformar) => {
          const resultado =
            transformar(ocorrencia);

          if (resultado.alterada) {
            ocorrencia =
              resultado.ocorrencia;
          }

          return resultado;
        }
      ),
    },

    notificar: jest.fn(async () => {}),

    // Autenticação simulada exclusivamente
    // para os testes automatizados.
    autenticar: (req, res, next) => {
      const token =
        req.headers.authorization;

      if (token === "Bearer admin-teste") {
        req.user = {
          id: "admin-1",
          perfil: "administrador",
          areasIds: ["area-1"],
        };

        return next();
      }

      if (token === "Bearer usuario-teste") {
        req.user = {
          id: "usuario-1",
          perfil: "usuario",
          areasIds: [],
        };

        return next();
      }

      return res.status(401).json({
        erro: "Não autenticado",
      });
    },
  };
});

afterEach(async () => {
  await fs.rm(diretorio, {
    recursive: true,
    force: true,
  });
});

function criarAmbiente() {
  const modulo =
    criarModuloAdmin(dependencias);

  const app = express();

  app.use(express.json());
  app.use("/admin", modulo.router);

  return { app, modulo };
}

describe("Integração do módulo administrativo", () => {
  test("exige middleware de autenticação", () => {
    expect(() =>
      criarModuloAdmin({
        ...dependencias,
        autenticar: undefined,
      })
    ).toThrow();
  });

  test("protege as rotas administrativas sem autenticação", async () => {
    const { app } = criarAmbiente();

    await request(app)
      .get("/admin/dashboard")
      .expect(401);

    await request(app)
      .get("/admin/tipos")
      .expect(401);

    await request(app)
      .get("/admin/areas")
      .expect(401);
  });

  test("impede acesso de usuários comuns", async () => {
    const { app } = criarAmbiente();

    await request(app)
      .get("/admin/dashboard")
      .set(
        "Authorization",
        "Bearer usuario-teste"
      )
      .expect(403);

    await request(app)
      .get("/admin/tipos")
      .set(
        "Authorization",
        "Bearer usuario-teste"
      )
      .expect(403);
  });

  test("disponibiliza o dashboard administrativo", async () => {
    const { app } = criarAmbiente();

    const resposta = await request(app)
      .get("/admin/dashboard")
      .set(
        "Authorization",
        "Bearer admin-teste"
      )
      .expect(200);

    expect(resposta.body.contagem).toEqual({
      aberta: 1,
      em_andamento: 0,
      resolvido: 0,
    });

    expect(
      resposta.body.ocorrencias
    ).toEqual([ocorrencia]);
  });

  test("disponibiliza o cadastro e a consulta de tipos", async () => {
    const { app, modulo } =
      criarAmbiente();

    const resposta = await request(app)
      .post("/admin/tipos")
      .set(
        "Authorization",
        "Bearer admin-teste"
      )
      .send({
        nome: "Infraestrutura",
      })
      .expect(201);

    const tipos = await request(app)
      .get("/admin/tipos")
      .set(
        "Authorization",
        "Bearer admin-teste"
      )
      .expect(200);

    expect(tipos.body).toEqual([
      resposta.body,
    ]);

    const ativos =
      await modulo.servicoConfiguracoes
        .listarTiposAtivos();

    expect(ativos).toEqual([
      resposta.body,
    ]);
  });

  test("integra a alteração de status com a notificação", async () => {
    const { app } = criarAmbiente();

    await request(app)
      .patch("/admin/ocorrencias/oc-1/status")
      .set(
        "Authorization",
        "Bearer admin-teste"
      )
      .send({
        status: "resolvido",
      })
      .expect(200);

    expect(ocorrencia.status).toBe(
      "resolvido"
    );

    expect(
      dependencias.notificar
    ).toHaveBeenCalledWith({
      id: "oc-1",
      type: "Infraestrutura",
      status: "resolvido",
    });
  });
});
