require("dotenv").config();

const cors = require("cors");
const express = require("express");
const ocorrenciaRoutes = require("./routes/ocorrencias.routes");

const app = express();
const port = Number(process.env.PORT) || 3000;

app.use(cors());
app.use(express.json());

app.get("/health", (_request, response) => {
  response.json({ status: "ok" });
});

app.use("/ocorrencias", ocorrenciaRoutes);

app.listen(port, "0.0.0.0", () => {
  console.log(`API rodando na porta ${port}`);
});
