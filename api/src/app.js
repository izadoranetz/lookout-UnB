
const fs = require("node:fs");
const path = require("node:path");
const cors = require("cors");
const express = require("express");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

const ocorrenciaRoutes = require("./routes/ocorrencias.routes");
const estatisticasRoutes = require("./routes/estatisticas.routes");

const app = express();

const openApiSpec = YAML.parse(
  fs.readFileSync(
    path.join(__dirname, "../openapi.yaml"),
    "utf8"
  )
);

app.use(cors());
app.use(express.json());

// Documentação da API
app.get("/api-docs.json", (_request, response) => {
  response.json(openApiSpec);
});

app.use(
  "/api-docs",
  swaggerUi.serve,
  swaggerUi.setup(openApiSpec)
);

// Verificação de disponibilidade
app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

// Rotas de ocorrências
app.use("/ocorrencias", ocorrenciaRoutes);

// Rotas de estatísticas
app.use(estatisticasRoutes);

module.exports = app;
