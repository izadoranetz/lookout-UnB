const express = require("express");
const ocorrenciaController = require("../controllers/ocorrencias.controller");

const router = express.Router();

router.post("/", ocorrenciaController.criar);
router.get("/", ocorrenciaController.listar);

module.exports = router;
