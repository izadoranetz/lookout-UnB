require("dotenv").config();

const fs = require("node:fs");
const path = require("node:path");
const cors = require("cors");
const express = require("express");
const estatisticasRoutes = require("./routes/estatisticas.routes");
const ocorrenciasRoutes = require("./routes/ocorrencias.routes");
const swaggerUi = require("swagger-ui-express");
const YAML = require("yaml");

const app = express();
const port = Number(process.env.PORT) || 3000;
const openApiSpec = YAML.parse(
  fs.readFileSync(path.join(__dirname, "../openapi.yaml"), "utf8"),
);

app.use(cors());
app.use(express.json());

app.get("/api-docs.json", (_request, response) => {
  response.json(openApiSpec);
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(openApiSpec));

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/ocorrencias", ocorrenciasRoutes);
app.use(estatisticasRoutes);

if (require.main === module) {
  app.listen(port, "0.0.0.0", () => {
    console.log(`API rodando na porta ${port}`);
  });
}

module.exports = app;
