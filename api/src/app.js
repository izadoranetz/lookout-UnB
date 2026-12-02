
const fs = require("node:fs");
const path = require("node:path");
const cors = require("cors");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

const ocorrenciaRoutes = require("./routes/ocorrencias.routes");
const usuariosRoutes = require("./routes/usuarios.routes");
const estatisticasRoutes = require("./routes/estatisticas.routes");
const authRoutes = require("./routes/auth.routes");
const {
  exigirPerfil,
  PERFIL_ADMIN,
} = require("./middlewares/autenticacao");


const ocorrenciaRepository = require(
    "./repositories/ocorrencias.repository"
);

const { criarModuloAdmin } = require(
    "./modules/admin/adminModule"
);

const notificacoes = require("./modules/notifications");

const openApiSpec = YAML.parse(
    fs.readFileSync(
        path.join(__dirname, "../openapi.yaml"),
        "utf8"
    )
);

function bloquearSemLogin(_request, response) {
  return response.status(401).json({
    error: "Não autenticado",
  });
}

function exigirUsuario(request, response, next) {
  if (!request.user?.id) {
    return bloquearSemLogin(request, response);
  }

  // Compatibilidade com o módulo de estatísticas.
  request.usuario = request.user;

  next();
}

function criarApp({ autenticar } = {}) {
  if (
      autenticar !== undefined &&
      typeof autenticar !== "function"
  ) {
    throw new TypeError(
        "Middleware de autenticação inválido"
    );
  }

  const app = express();

  const autenticacao = express.Router();

  autenticacao.use(
      autenticar || bloquearSemLogin,
      exigirUsuario
  );

  app.use(cors());
  app.use(express.json());

  // Documentação da API.
  app.get("/api-docs.json", (_request, response) => {
    response.json(openApiSpec);
  });

  app.use(
      "/api-docs",
      swaggerUi.serve,
      swaggerUi.setup(openApiSpec)
  );

  // Verificação de disponibilidade.
  app.get("/health", (_request, response) => {
    response.json({ status: "ok" });
  });

  // Login (UC02). Rota pública: precisa vir antes da proteção abaixo.
  app.use("/auth", authRoutes);

  // O servidor real injeta autenticarJwt; fábricas sem middleware ficam
  // disponíveis para testes isolados das rotas.
  if (autenticar) {
    app.use("/ocorrencias", autenticacao);
    app.use("/estatisticas", autenticacao);
    app.use("/admin/relatorio", autenticacao);

    // Cadastro (POST /usuarios) é público; o restante exige login.
    app.use("/usuarios", (request, response, next) => {
      if (request.method === "POST" && request.path === "/") {
        return next();
      }
      return autenticacao(request, response, next);
    });
  }

  // Rotas de ocorrências.
  app.use("/ocorrencias", ocorrenciaRoutes);

  // Rotas de estatísticas e relatório.
  app.use(estatisticasRoutes);

  app.use("/usuarios", usuariosRoutes);

  // Rotas administrativas.
  if (autenticar) {
    const admin = criarModuloAdmin({
      repositorioOcorrencias: ocorrenciaRepository,
      notificar: notificacoes.notifyStatusChange,
      autenticar: autenticacao,
    });

    // Somente administrador (TD03): usuário comum recebe 403.
    app.use(
        "/admin",
        autenticacao,
        exigirPerfil(PERFIL_ADMIN),
        admin.router
    );
  } else {
    app.use("/admin", bloquearSemLogin);
  }

  // Protege as notificações antes que suas rotas
  // possam consultar o cabeçalho provisório x-user-id.
  app.use(
      ["/me", "/occurrences"],
      autenticacao
  );

  app.use(notificacoes.router);

  return app;
}

// Para exigir login no servidor de verdade, troque por:
//   const app = criarApp({ autenticar: autenticarJwt });
// Só faça isso depois que o app mobile enviar o token no header Authorization,
// senão registrar e listar ocorrências passam a receber 401.
const app = criarApp();


module.exports = app;
module.exports.criarApp = criarApp;