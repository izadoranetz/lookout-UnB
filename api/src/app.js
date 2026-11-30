const cors = require("cors");
const express = require("express");
const ocorrenciaRoutes = require("./routes/ocorrencias.routes");
const usuariosRoutes = require("./routes/usuarios.routes");

const app = express();

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/ocorrencias", ocorrenciaRoutes);
app.use("/usuarios", usuariosRoutes);

module.exports = app;
