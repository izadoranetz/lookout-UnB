const express = require("express");
const estatisticasController = require("../controllers/estatisticas.controller");

const router = express.Router();

router.get("/estatisticas", estatisticasController.consultar);
router.get("/admin/relatorio", estatisticasController.gerarRelatorio);

module.exports = router;
